import { Test, TestingModule } from '@nestjs/testing';
import { NotebooksController } from './notebooks.controller';
import { NotebooksService } from './notebooks.service';
import { Notebook } from './entities/notebook.entity';
import { HttpException, HttpStatus } from '@nestjs/common';

describe('NotebooksController (Test unitario con service mockeado)', () => {
  let controller: NotebooksController;
  let service: NotebooksService;

  //Simulo data en la DB
  let mockedNotebook = [{id: 1, title: "Notebook falsa", content: "Contenido falso de notebook"}];

  //Simulo informacion para crear nueva notebook
  let dataDto = {title: "Nueva Notebook falsa", content: "Otra descripcion falsa"};
  let mockedNuevaNotebook = {id: 2, ...dataDto};

  //Respuestas esperadas para cada método del servicio mockeado en caso de exito
  let mockedNotebookService = {
    findAll: () => mockedNotebook,
    create: () => mockedNuevaNotebook,
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [NotebooksController],
      providers: [{
        provide: NotebooksService,
        useValue: mockedNotebookService
      }],
    }).compile();

    controller = module.get<NotebooksController>(NotebooksController);
    service = module.get<NotebooksService>(NotebooksService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe("Testeo del método findAll()", () => {
    it("Debería devolver una lista de notebooks", async () => {
      //Simulo que el método findAll() del servicio devuelve la notebook falsa
      jest.spyOn(service, "findAll").mockImplementation(async () => mockedNotebook);
  
      //El método del controlador debería devolver lo mismo que el servicio mockeado
      const resultadoFind = await controller.findAll();
      expect(resultadoFind).toEqual(mockedNotebook);
    });
  
    it("Debería arrojar error HttpException si falla el servicio", async () => {
      //Simulo que ocurre un error en el método findAll() del service
      jest.spyOn(service, "findAll").mockImplementation(async () => {
        throw new Error("Error al llamar al servicio");
      })
      
      //Se debería rechazar la operación y arrojar el error que indica el controlador
      await expect(controller.findAll()).rejects.toThrow(
        new HttpException("Error retrieving notebooks", HttpStatus.INTERNAL_SERVER_ERROR)
      )
    });
  })

  describe("Testeo del método create()", () => {
    it("Debería devolver el objeto creado de tipo Dto", async () => {
      //Simulo que el servicio crea la notebook mockeada
      jest.spyOn(service, "create").mockImplementation(async () => mockedNuevaNotebook)
  
      //Se espera que el controlador cree la misma notebook que la mockeada al pasarle la data adecuada
      const resultadoCreate = await controller.create(dataDto);
      expect(resultadoCreate).toEqual(mockedNuevaNotebook);    
    });
  
    it("Debería arrojar HttpException al crear nueva notebook de manera erronea", async () => {
      //Simulo que ocurre un error en el método findAll() del service
      jest.spyOn(service, "create").mockImplementation(async () => {
        throw new Error("Error interno al crear la notebook");
      })
      
      //Al faltar la ID, no se podría crear la notebook y se debería arrojar el error que marca el controlador
      let dataIncorrectaDto = {title: "Notebook sin ID", content: "Otra descripcion falsa"};
  
      await expect(controller.create(dataIncorrectaDto)).rejects.toThrow(
        new HttpException("Error creating notebook", HttpStatus.BAD_REQUEST)
      );    
    });
  })
});
