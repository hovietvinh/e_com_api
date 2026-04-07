import { Body, Controller, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { RefreshTokenGuard } from './guards/refresh-token.guard';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { LoginDto } from './dto/login.dto';
import { ApiBearerAuth, ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post("register")
    @HttpCode(201)
    @ApiOperation({
        summary: 'Register a new user'
    })
    @ApiResponse({
        status: 201,
        description: 'User registered successfully',
        type: AuthResponseDto
    })
    @ApiResponse({
        status: 409,
        description: 'User already exists'
    })
    @ApiResponse({
        status: 500,
        description: 'Failed to register user'
    })
    async register(@Body() registerDto:RegisterDto):Promise<AuthResponseDto>{
        return await this.authService.register(registerDto)
    }

    @Post("refresh")
    @HttpCode(HttpStatus.OK)
    @UseGuards(RefreshTokenGuard)
    @ApiOperation({
        summary: 'Refresh access token'
    })
    @ApiResponse({
        status: 200,
        description: 'Access token refreshed successfully',
        type: AuthResponseDto
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid refresh token'
    })
    @ApiResponse({
        status: 500,
        description: 'Failed to refresh access token'
    })
    async refresh(@GetUser('id') userId:string):Promise<AuthResponseDto>{
        return this.authService.refreshTokens(userId)
    }

    
    
    
    @ApiBearerAuth('JWT-auth')
    @Post("logout")
    @ApiOperation({
        summary: 'Logout user'
    })
    @ApiResponse({
        status: 200,
        description: 'Logged out successfully'
    })
    @ApiResponse({
        status: 401,
        description: 'Unauthorized - Invalid token'
    })
    @ApiResponse({
        status: 500,
        description: 'Failed to logout user'
    })
    @UseGuards(JwtAuthGuard)
    @HttpCode(HttpStatus.OK)
    async logout(@GetUser('id') userId:string):Promise<{message:string}>{
        await this.authService.logout(userId)
        return {message:"Logged out successfully"}
    }

    @Post("login")
    @ApiOperation({
        summary: 'Login user'
    })
    @ApiResponse({
        status: 200,
        description: 'User logged in successfully',
        type: AuthResponseDto
    })
    @ApiResponse({
        status: 500,
        description: 'Failed to login user'
    })
    @HttpCode(HttpStatus.OK)
    async login(@Body() loginDto: LoginDto):Promise<AuthResponseDto>{
        return await this.authService.login(loginDto)
    }
}
