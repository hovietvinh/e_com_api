import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UserResponseDto } from './dto/user-response.dto';
import type { RequestWithUser } from 'src/common/interfaces/request-with-interface';
import { UsersService } from './users.service';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { UpdateUserDto } from './dto/update-user.dto';
import { GetUser } from 'src/common/decorators/get-user.decorator';
import { ChangePassordDto } from './dto/change-password.dto';

@ApiTags('Users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {

    constructor(private readonly usersService:UsersService){}

    @Get('me')
    @ApiOperation({summary:"get current user"})
    @ApiResponse({
        status:200,
        description:"success",
        type:UserResponseDto
    })
    @ApiResponse({
        status:401,
        description:"Unauthorized"
    })
    async getProfile(@Req() req: RequestWithUser): Promise<UserResponseDto>{
        return await this.usersService.findOne(req.user.id)
    }

    @Get('')
    @Roles(Role.ADMIN)
    @ApiOperation({summary:"get all users"})
    @ApiResponse({
        status:200,
        description:"success",
        type:[UserResponseDto],
        isArray:true
    })
    @ApiResponse({
        status:401,
        description:"Unauthorized"
    })
    async findAll(){
        return await this.usersService.findAll()
    }

    @Get(':id')
    @Roles(Role.ADMIN)
    @ApiOperation({summary:"get user by id"})
    @ApiResponse({
        status:200,
        description:"success",
        type:UserResponseDto
    })
    @ApiResponse({
        status:401,
        description:"Unauthorized"
    })
    async findOne(@Req() req: RequestWithUser): Promise<UserResponseDto>{
        return await this.usersService.findOne(req.user.id)
    }

    @Patch('me')
    @ApiOperation({summary:"update current user"})
    @ApiBody({type:UpdateUserDto})
    @ApiResponse({
        status:200,
        description:"success",
        type:UserResponseDto
    })
    @ApiResponse({
        status:401,
        description:"Unauthorized"
    })
    async updateProfile(@GetUser('id') userId:string, @Body() updateUserDto:UpdateUserDto){
        return await this.usersService.update(userId, updateUserDto)
    }

    @Patch('me/password')
    @ApiOperation({summary:"update current user password"})
    @HttpCode(HttpStatus.OK)
    @ApiResponse({
        status:200,
        description:"success"
    })
    @ApiResponse({
        status:401,
        description:"Unauthorized"
    })
    async updatePassword(@GetUser('id') userId:string, @Body() changePassordDto:ChangePassordDto): Promise<{message:string}>{
        return await this.usersService.changePassword(userId, changePassordDto)
    }

    @Delete("me")
    @ApiOperation({summary:"delete current user"})
    @ApiResponse({
        status:200,
        description:"success"
    })
    @ApiResponse({
        status:401,
        description:"Unauthorized"
    })
    async deleteProfile(@GetUser('id') userId:string){
        return await this.usersService.remove(userId)
    }

    @Delete(':id')
    @Roles(Role.ADMIN)
    @ApiOperation({summary:"delete user by id"})
    @ApiResponse({
        status:200,
        description:"success"
    })
    @ApiResponse({
        status:401,
        description:"Unauthorized"
    })
    async remove(@Param('id') id:string): Promise<{message:string}>{
        return await this.usersService.remove(id)
    }


}
