import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UserResponseDto } from './dto/user-response.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt'
import { ChangePassordDto } from './dto/change-password.dto';

@Injectable()
export class UsersService {
    constructor(private prisma:PrismaService){}
    private readonly SALT_ROUNDS = 12

    async findOne(id:string): Promise<UserResponseDto>{
        const user =await this.prisma.user.findUnique({
            where:{
                id
            },
            select:{
                id:true,
                email:true,
                firstName:true,
                lastName:true,
                role:true,
                createdAt:true,
                updatedAt:true
            }
        })
        if(!user){
            throw new Error("User not found")
        }
        return user
    }

    async findAll(): Promise<UserResponseDto[]>{
        const users = await this.prisma.user.findMany({
            select:{
                id:true,
                email:true,
                firstName:true,
                lastName:true,
                role:true,
                createdAt:true,
                updatedAt:true
            },
            orderBy:{
                createdAt:"desc"
            }
        })
        return users
    }

    async update(id:string, data:UpdateUserDto): Promise<UserResponseDto>{
        const existUser = await this.prisma.user.findUnique({
            where:{
                id
            }
        })
        if(!existUser){
            throw new Error("User not found")
        }

        if(data.email && data.email !== existUser.email){
            const existEmail = await this.prisma.user.findUnique({
                where:{
                    email:data.email
                }
            })
            if(existEmail){
                throw new Error("Email already exists")
            }
        }

        const user = await this.prisma.user.update({
            where:{
                id
            },
            data,
            select:{
                id:true,
                email:true,
                firstName:true,
                lastName:true,
                role:true,
                createdAt:true,
                updatedAt:true
            },
        })
        return user
    }

    async changePassword(id:string, data:ChangePassordDto): Promise<{message:string}>{
        const user = await this.prisma.user.findUnique({
            where:{
                id
            }
        })
        if(!user){
            throw new Error("User not found")
        }
        const isMatch = await bcrypt.compare(data.currentPassword, user.password)
        if(!isMatch){
            throw new Error("Current password is incorrect")
        }

        const isSame = await bcrypt.compare(data.newPassword, user.password)
        if(isSame){
            throw new Error("New password cannot be the same as the current password")
        }
        const hashedPassword = await bcrypt.hash(data.newPassword,this.SALT_ROUNDS)
        await this.prisma.user.update({
            where:{
                id
            },
            data:{
                password:hashedPassword
            }
        })
        return {message:"Password updated successfully"}
    }

    async remove(id:string): Promise<{message:string}>{
        const user = await this.prisma.user.findUnique({
            where:{
                id
            }
        })
        if(!user){
            throw new Error("User not found")
        }
        await this.prisma.user.delete({
            where:{
                id
            }
        })
        return {message:"User deleted successfully"}
    }
}
