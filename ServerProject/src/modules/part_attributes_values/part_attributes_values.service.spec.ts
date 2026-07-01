import { Test, TestingModule } from '@nestjs/testing';
import { PartAttributesValuesService } from './part_attributes_values.service';

describe('PartAttributesValuesService', () => {
  let service: PartAttributesValuesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PartAttributesValuesService],
    }).compile();

    service = module.get<PartAttributesValuesService>(PartAttributesValuesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
