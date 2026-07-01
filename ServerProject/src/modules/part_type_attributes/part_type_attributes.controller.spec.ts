import { Test, TestingModule } from '@nestjs/testing';
import { PartTypeAttributesController } from './part_type_attributes.controller';

describe('PartTypeAttributesController', () => {
  let controller: PartTypeAttributesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartTypeAttributesController],
    }).compile();

    controller = module.get<PartTypeAttributesController>(PartTypeAttributesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
