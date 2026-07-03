import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PassMapData } from './entities/pass-map-data.entity';
import { PassMapService } from './pass-map.service';
import { PassMapController } from './pass-map.controller';

@Module({
  imports: [TypeOrmModule.forFeature([PassMapData])],
  controllers: [PassMapController],
  providers: [PassMapService],
  exports: [PassMapService],
})
export class PassMapModule {}
