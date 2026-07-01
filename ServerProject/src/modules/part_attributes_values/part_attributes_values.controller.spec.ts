import { Test, TestingModule } from '@nestjs/testing';
import { PartAttributesValuesController } from './part_attributes_values.controller';

describe('PartAttributesValuesController', () => {
  let controller: PartAttributesValuesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PartAttributesValuesController],
    }).compile();

    controller = module.get<PartAttributesValuesController>(PartAttributesValuesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
