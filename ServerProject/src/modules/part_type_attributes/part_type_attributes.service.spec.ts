import { Test, TestingModule } from '@nestjs/testing';
import { PartTypeAttributesService } from './part_type_attributes.service';

describe('PartTypeAttributesService', () => {
  let service: PartTypeAttributesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [PartTypeAttributesService],
    }).compile();

    service = module.get<PartTypeAttributesService>(PartTypeAttributesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
