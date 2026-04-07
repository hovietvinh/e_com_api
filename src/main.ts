import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Logger, ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({
    whitelist:true,
    forbidUnknownValues:true,
    transform:true,
    transformOptions:{
      enableImplicitConversion:true
    }
  }))

  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',')??"http://localhost:3000",
    credentials:true,
    methods:['GET','POST','PUT','DELETE','PATCH'],
    allowedHeaders:['Content-Type','Authorization','Accept']
  })

  const config = new DocumentBuilder().setTitle("API document").setDescription("API documentation").setVersion("1.0").addBearerAuth({
    type:"http",
    scheme:"bearer",
    bearerFormat:"JWT",
    name:"JWT",
    description:"Enter JWT token",
    in:"header"
  }, "JWT-auth").addServer("http://localhost:3001","Local server").build()
  const document = SwaggerModule.createDocument(app,config)
  SwaggerModule.setup('api/v1/docs',app,document,{
    swaggerOptions:{
      persistAuthorization:true,
      tagsSorter:'alpha',
      operationsSorter:'alpha'
    },
    customSiteTitle:"API Docs",
  })


  await app.listen(process.env.PORT ?? 3001);
}
bootstrap().catch((error)=>{
  Logger.error('Error starting server', error)
  process.exit(1)
});
