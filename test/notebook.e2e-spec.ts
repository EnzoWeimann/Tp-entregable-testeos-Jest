import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notebook } from '../src/notebooks/entities/notebook.entity';
import { NotebooksModule } from '../src/notebooks/notebooks.module';

describe('Test de integracion Notebooks (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
        type: 'mysql',
        host: 'localhost',
        port: 3306,
        username: 'root',
        password: 'admin', 
        database: 'notebooks',
        entities: [Notebook],
        synchronize: true,
        dropSchema: true,
        logging: false,
      }),
      NotebooksModule
    ],
    }).compile();

    app = moduleFixture.createNestApplication();

    //Configuro ValidationPipe porque las de Dto no están funcionando sino
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true, 
      forbidNonWhitelisted: true,
      transform: true
    }))

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe("Endpoint /notebooks con método GET", () => {
    it('/notebooks debería devolver un arreglo vacio', () => {
      return request(app.getHttpServer())
        .get('/notebooks')
        .expect(200) //Se espera respuesta con estado 200: OK
        .expect([]);
    });
  });
  
  describe("Endpoint /notebooks con método POST", () => {
    it('/notebooks debería devolver el objeto notebook creado', async () => {
      //Notebook de prueba a cargar en la base de datos
      const notebookTestDto = {
        title: "Notebook e2e",
        content: "Notebook de prueba para test e2e"
      }

      //Se espera que llegue respuesta con estado 201: Creado
      await request(app.getHttpServer()).post("/notebooks").send(notebookTestDto).expect(201);

      //Se verifica que el servidor responda correctamente
      const respuestaServer = await request(app.getHttpServer()).get("/notebooks").expect(200);

      //El objeto creado debe tener un id generado automáticamente
      expect(respuestaServer.body[0].id).toBeDefined();

      //El body del único objeto de la DB debe coincidir con el creado recien
      expect(respuestaServer.body[0]).toMatchObject(notebookTestDto);
    });

    it("Debería arrojar error si se quiere crear notebook con data erronea", () => {
      //El título es requerido para su creación
      const dataNoValida = {
        title: "", 
        content: "Contenido válido en objeto no válido"
      };

      //Se debería devolver un error de tipo 400: Bad Request
      return request(app.getHttpServer()).post("/notebooks").send(dataNoValida).expect(400);
    })
  });
});
