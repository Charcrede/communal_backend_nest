import { publicArticleSql } from '../articles/publication';
import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Rubric } from './entities/rubric.entity';
import { CreateRubricDto } from './dto/create-rubric.dto';
import { UpdateRubricDto } from './dto/update-rubric.dto';
import { Logger } from '@nestjs/common';

@Injectable()
export class RubricsService {
  private readonly logger = new Logger(RubricsService.name);
  constructor(
    @InjectRepository(Rubric)
    private rubricsRepository: Repository<Rubric>,
  ) {}

  async create(createRubricDto: CreateRubricDto): Promise<Rubric> {
    const rubric = this.rubricsRepository.create(createRubricDto);
    this.logger.log("je suis arrivé ici")
    try {
      return await this.rubricsRepository.save(rubric);
    } catch (error) {
      throw error;
    }
  }

  private publicRubrics() {
    return this.rubricsRepository.createQueryBuilder('rubric')
      .leftJoinAndSelect('rubric.articles', 'article', publicArticleSql('article'), { publicationNow: new Date() })
      .leftJoin('article.creator', 'creator')
      .addSelect(['creator.id', 'creator.name'])
      .leftJoinAndSelect('article.media', 'media');
  }

  async findAll(): Promise<Rubric[]> {
    return this.publicRubrics().orderBy('rubric.created_at', 'DESC').getMany();
  }

  async findOne(id: string): Promise<Rubric> {
    const rubric = await this.publicRubrics().where('rubric.id = :id', { id }).getOne();
    if (!rubric) throw new NotFoundException('Rubrique introuvable.');
    return rubric;
  }

  async findOneBySlug(slug: string): Promise<Rubric> {
    const rubric = await this.publicRubrics().where('rubric.slug = :slug', { slug }).getOne();
    if (!rubric) throw new NotFoundException('Rubrique introuvable.');
    return rubric;
  }

  async update(id: string, updateRubricDto: UpdateRubricDto): Promise<Rubric> {
    const rubric = await this.findOne(id);
    
    Object.assign(rubric, updateRubricDto);
    
    try {
      return await this.rubricsRepository.save(rubric);
    } catch (error) {
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.rubricsRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Rubric not found');
    }
  }
}