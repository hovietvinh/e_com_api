import { ConflictException, Injectable, InternalServerErrorException, UnauthorizedException, UseGuards } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import * as bcrypt from 'bcrypt'
import { randomBytes } from 'crypto';
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';


@Injectable()
export class AuthService {
    private readonly SALT_ROUNDS = 12
    constructor(private prisma: PrismaService, private jwtService:JwtService){}

    async register(registerDto:RegisterDto):Promise<AuthResponseDto>{
        const {email,password,firstName,lastName} = registerDto

        const existingUser = await this.prisma.user.findUnique({
            where:{email}
        })

        if(existingUser){
            throw new ConflictException("User already exists")
        }

        try {
            const hashedPassword = await bcrypt.hash(password,this.SALT_ROUNDS)
            const user = await this.prisma.user.create({
                data:{
                    email,
                    password:hashedPassword,
                    firstName,
                    lastName
                },
                select:{
                    id:true,
                    email:true,
                    firstName:true,
                    lastName:true,
                    role:true,
                    password:false
                }
            })

            const tokens = await this.generateTokens(user.id,user.email)
            await this.updateRefreshToken(user.id,tokens.refreshToken)
            return {
                ...tokens,
                user
            }
        } catch (error) {
            throw new InternalServerErrorException("Failed to register user")
        }

    }

    async generateTokens(userId:string,email:string):Promise<{accessToken:string,refreshToken:string}>{
        const payload = {email, sub:userId}
        const refreshId = randomBytes(16).toString('hex')
        const [accessToken,refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {expiresIn:"15m"}),
            this.jwtService.signAsync({...payload, refreshId}, {expiresIn:"7d"}),
        ])
        return {accessToken,refreshToken}
    }

    private async updateRefreshToken(userId:string,refreshToken:string){
        await this.prisma.user.update({
            where:{id:userId},
            data:{
                refreshToken
            }
        })
    }

    async refreshTokens(userId: string){
        const user = await this.prisma.user.findUnique({
            where:{id:userId},
            select:{
                id:true,
                email:true,
                firstName:true,
                lastName:true,
                role:true,
                password:false
            }
        })
        if(!user){
            throw new UnauthorizedException("Unauthorized - User not found")
        }
        const tokens = await this.generateTokens(user.id,user.email)

        await this.updateRefreshToken(user.id,tokens.refreshToken)
        return {
            ...tokens,
            user
        }
    }

    async logout(userId:string){
        await this.prisma.user.update({
            where:{
                id:userId
            },
            data:{
                refreshToken:null
            },
        })
    }

    async login(loginDto:LoginDto): Promise<AuthResponseDto>{
        const {email,password} = loginDto
        const user = await this.prisma.user.findUnique({
            where:{email}
        })
        if(!user){
            throw new UnauthorizedException("No user found with this email")
        }

        const passwordMatches = await bcrypt.compare(password,user.password)
        if(!passwordMatches){
            throw new UnauthorizedException("Invalid credentials")
        }
        const tokens = await this.generateTokens(user.id,user.email)

        await this.updateRefreshToken(user.id,tokens.refreshToken)
        return {
            ...tokens,
            user:{
                    id:user.id,
                    email:user.email,
                    firstName:user?.firstName,
                    lastName:user?.lastName,
                    role:user?.role
                }
        }
    }
}
