import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {

    constructor(){
        const adapter = new PrismaPg({
            connectionString: process.env.DATABASE_URL!,
        });
        super({
            adapter,
            log: process.env.NODE_ENV === 'deployment' ? ['query','error','warn'] : ['error'],
        })
    }
    async onModuleInit() {
        await this.$connect();
        console.log('db connect success');
        
    }
    async onModuleDestroy() {
        await this.$disconnect();
        console.log('db disconnection');
    }
    async cleanDatabase(){
        if(process.env.NODE_ENV !== 'production'){
            throw new Error("Cannot clean DB in pro")
        }

        const models = Reflect.ownKeys(this).filter((key)=> typeof key ==='string' && !key.startsWith('_'))
        return Promise.all(models.map((model) => this[model].deleteMany()))
    }
}
