import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): string {
    return 'Sports Analysis API - Sistema de Análisis Deportivo';
  }
}
