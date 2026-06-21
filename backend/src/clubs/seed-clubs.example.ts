/**
 * Script de ejemplo para crear clubes y divisiones de prueba
 * 
 * Este archivo muestra cómo crear clubes y equipos usando los servicios.
 * Puedes adaptarlo para tu propio seed.ts principal.
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { ClubsService } from './clubs.service';
import { TeamsService } from '../teams/teams.service';

async function seedClubs() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const clubsService = app.get(ClubsService);
  const teamsService = app.get(TeamsService);

  try {
    console.log('🌱 Seeding clubes...');

    // Crear Club 1: Club Deportivo Morón
    const clubMoron = await clubsService.create({
      name: 'Club Deportivo Morón',
      description: 'Club deportivo con más de 50 años de trayectoria en la zona oeste',
      location: 'Morón',
      address: 'Av. Rivadavia 17200, Morón',
      phone: '+54 11 4628-1234',
      email: 'info@cdmoron.com.ar',
      foundedYear: 1971,
      colors: 'Azul y Blanco',
      isActive: true
    });
    console.log('✅ Club creado: Club Deportivo Morón');

    // Crear divisiones para Morón
    await teamsService.create({
      name: 'Morón - Primera División',
      description: 'Equipo principal del club',
      location: 'Morón',
      category: 'Primera',
      sport: 'futbol',
      clubId: clubMoron.id
    });

    await teamsService.create({
      name: 'Morón - Reserva',
      description: 'Equipo de reserva',
      location: 'Morón',
      category: 'Reserva',
      sport: 'futbol',
      clubId: clubMoron.id
    });

    await teamsService.create({
      name: 'Morón - Sub 20',
      description: 'División juvenil',
      location: 'Morón',
      category: 'Sub-20',
      sport: 'futbol',
      clubId: clubMoron.id
    });

    console.log('✅ Divisiones creadas para Morón: 3 equipos');

    // Crear Club 2: Club Atlético Laferrere
    const clubLaferrere = await clubsService.create({
      name: 'Club Atlético Laferrere',
      description: 'Institución deportiva con fuerte presencia en la comunidad',
      location: 'Laferrere',
      address: 'Calle 9 de Julio 1500, Laferrere',
      phone: '+54 11 4627-5678',
      email: 'contacto@calaferrere.com.ar',
      foundedYear: 1965,
      colors: 'Verde y Blanco',
      isActive: true
    });
    console.log('✅ Club creado: Club Atlético Laferrere');

    // Crear divisiones para Laferrere
    await teamsService.create({
      name: 'Laferrere - Primera',
      description: 'Equipo titular',
      location: 'Laferrere',
      category: 'Primera',
      sport: 'futbol',
      clubId: clubLaferrere.id
    });

    await teamsService.create({
      name: 'Laferrere - Femenino',
      description: 'Equipo femenino del club',
      location: 'Laferrere',
      category: 'Femenino',
      sport: 'futbol',
      clubId: clubLaferrere.id
    });

    await teamsService.create({
      name: 'Laferrere - Básquet',
      description: 'División de básquetbol',
      location: 'Laferrere',
      category: 'Primera',
      sport: 'basquet',
      clubId: clubLaferrere.id
    });

    console.log('✅ Divisiones creadas para Laferrere: 3 equipos');

    // Crear Club 3: Polideportivo San Justo
    const clubSanJusto = await clubsService.create({
      name: 'Polideportivo San Justo',
      description: 'Club multideportivo de la zona',
      location: 'San Justo',
      address: 'Av. Ignacio Arieta 3550, San Justo',
      phone: '+54 11 4651-9012',
      email: 'info@polisanjusto.com',
      foundedYear: 1985,
      colors: 'Rojo y Negro',
      isActive: true
    });
    console.log('✅ Club creado: Polideportivo San Justo');

    // Crear divisiones multideportivas para San Justo
    await teamsService.create({
      name: 'San Justo - Fútbol',
      description: 'División de fútbol',
      location: 'San Justo',
      category: 'Primera',
      sport: 'futbol',
      clubId: clubSanJusto.id
    });

    await teamsService.create({
      name: 'San Justo - Vóley',
      description: 'Equipo de vóley',
      location: 'San Justo',
      category: 'Primera',
      sport: 'voley',
      clubId: clubSanJusto.id
    });

    await teamsService.create({
      name: 'San Justo - Handball',
      description: 'Equipo de handball',
      location: 'San Justo',
      category: 'Primera',
      sport: 'handball',
      clubId: clubSanJusto.id
    });

    console.log('✅ Divisiones creadas para San Justo: 3 equipos');

    console.log('\n🎉 Seeding completado exitosamente!');
    console.log('\n📊 Resumen:');
    console.log('- Clubes creados: 3');
    console.log('- Divisiones creadas: 9');
    console.log('\n🌐 Puedes ver los clubes en: http://localhost:3000/clubes');

  } catch (error) {
    console.error('❌ Error durante el seeding:', error);
  } finally {
    await app.close();
  }
}

// Ejecutar el seed
seedClubs();

/**
 * Para ejecutar este script:
 * 
 * 1. Compilar el proyecto:
 *    npm run build
 * 
 * 2. Ejecutar el seed:
 *    node dist/clubs/seed-clubs.example.js
 * 
 * O agregar el código a tu seed.ts principal
 */
