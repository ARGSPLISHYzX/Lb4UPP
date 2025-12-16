const { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function generateOpenApiSpec() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Warehouse Management System API')
    .setDescription('API documentation for the warehouse management system')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  
  // Write to YAML file
  const fs = require('fs');
  const yaml = require('js-yaml');
  
  try {
    const yamlDoc = yaml.dump(document);
    fs.writeFileSync('docs/api.yaml', yamlDoc);
    console.log('API specification successfully written to docs/api.yaml');
  } catch (e) {
    console.error('Error writing API spec to file:', e);
  }
  
  await app.close();
}

generateOpenApiSpec();