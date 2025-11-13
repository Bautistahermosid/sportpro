import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AuthService } from './auth/auth.service';
import { TeamsService } from './teams/teams.service';
import { AthletesService } from './athletes/athletes.service';
import { BiometricsService } from './biometrics/biometrics.service';
import { MedicalHistoryService } from './medical-history/medical-history.service';

async function seedDatabase() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const authService = app.get(AuthService);
  const teamsService = app.get(TeamsService);
  const athletesService = app.get(AthletesService);
  const biometricsService = app.get(BiometricsService);
  const medicalHistoryService = app.get(MedicalHistoryService);

  try {
    console.log('🌱 Iniciando seed de la base de datos...');

    // Crear usuarios por defecto
    await authService.createDefaultUsers();
    console.log('✅ Usuarios creados');

    // Obtener usuarios creados
    const users = await authService['usersRepository'].find();
    const ctUser = users.find(u => u.role === 'ct');
    const adminUser = users.find(u => u.username === 'admin');
    const deportistaUser = users.find(u => u.role === 'deportista');

    // Crear equipos de ejemplo
    const teams = [
      {
        name: 'Morón 1',
        description: 'Equipo principal de Morón',
        location: 'Morón',
        category: '1',
        sport: 'football',
        coachIds: ctUser ? [ctUser.id] : [],
      },
      {
        name: 'Morón 2',
        description: 'Segundo equipo de Morón',
        location: 'Morón',
        category: '2',
        sport: 'football',
        coachIds: ctUser ? [ctUser.id] : [],
      },
      {
        name: 'Morón 3',
        description: 'Tercer equipo de Morón',
        location: 'Morón',
        category: '3',
        sport: 'football',
        coachIds: ctUser ? [ctUser.id] : [],
      },
      {
        name: 'Laferrere 1',
        description: 'Equipo principal de Laferrere',
        location: 'Laferrere',
        category: '1',
        sport: 'football',
        coachIds: adminUser ? [adminUser.id] : [],
      },
      {
        name: 'Laferrere 2',
        description: 'Segundo equipo de Laferrere',
        location: 'Laferrere',
        category: '2',
        sport: 'football',
        coachIds: adminUser ? [adminUser.id] : [],
      },
    ];

    const createdTeams = [];
    for (const teamData of teams) {
      try {
        const existingTeam = await teamsService['teamsRepository'].findOne({
          where: { name: teamData.name }
        });
        if (!existingTeam) {
          const team = await teamsService.create(teamData);
          createdTeams.push(team);
        } else {
          createdTeams.push(existingTeam);
        }
      } catch (error) {
        console.error(`Error al crear equipo ${teamData.name}:`, error);
      }
    }
    console.log('✅ Equipos creados');

    if (ctUser && deportistaUser) {
      // Crear deportistas de ejemplo
      const athletes = [
        {
          firstName: 'Juan',
          lastName: 'Pérez',
          position: 'Delantero',
          jerseyNumber: 9,
          dateOfBirth: new Date('1995-03-15'),
          height: 180,
          weight: 75,
          nationality: 'España',
          userId: deportistaUser.id,
        },
        {
          firstName: 'Carlos',
          lastName: 'Rodríguez',
          position: 'Mediocampista',
          jerseyNumber: 8,
          dateOfBirth: new Date('1992-07-22'),
          height: 175,
          weight: 70,
          nationality: 'España',
          userId: deportistaUser.id,
        },
        {
          firstName: 'Miguel',
          lastName: 'García',
          position: 'Defensor',
          jerseyNumber: 4,
          dateOfBirth: new Date('1990-11-08'),
          height: 185,
          weight: 80,
          nationality: 'España',
          userId: deportistaUser.id,
        },
        {
          firstName: 'Luis',
          lastName: 'Martínez',
          position: 'Portero',
          jerseyNumber: 1,
          dateOfBirth: new Date('1988-05-12'),
          height: 190,
          weight: 85,
          nationality: 'España',
          userId: deportistaUser.id,
        },
        {
          firstName: 'Andrés',
          lastName: 'López',
          position: 'Delantero',
          jerseyNumber: 7,
          dateOfBirth: new Date('1993-09-30'),
          height: 178,
          weight: 72,
          nationality: 'España',
          userId: deportistaUser.id,
        },
      ];

      const createdAthletes = [];
      for (const athleteData of athletes) {
        const athlete = await athletesService.create(athleteData);
        createdAthletes.push(athlete);
      }
      console.log('✅ Deportistas creados');

      // Crear datos biométricos de ejemplo para el primer deportista
      if (createdAthletes.length > 0) {
        const biometricData = {
          weight: 72.5,
          height: 175,
          bodyFat: 12.3,
          muscleMass: 58.2,
          waterPercentage: 58.5,
          boneDensity: 2.8,
          visceralFat: 8,
          restingHeartRate: 58,
          maxHeartRate: 185,
          vo2Max: 52.3,
          bloodPressure: { systolic: 118, diastolic: 76 },
          bloodSugar: 95,
          cholesterol: 180,
          sleepScore: 87,
          stressLevel: 3.2,
          recoveryScore: 89,
          athleteId: createdAthletes[0].id,
        };

        await biometricsService.create(biometricData);
        console.log('✅ Datos biométricos creados');

        // Crear historial médico de ejemplo
        const medicalRecord = {
          type: 'Esguince de tobillo',
          location: 'Tobillo derecho',
          date: new Date('2025-09-15'),
          severity: 'Moderado' as any,
          status: 'En recuperación' as any,
          description: 'Esguince grado II durante entrenamiento de fútbol',
          treatment: 'Reposo, hielo, compresión y elevación. Fisioterapia',
          doctor: 'Dr. María González',
          followUpDate: new Date('2025-10-15'),
          restrictions: ['Sin deportes de contacto', 'Evitar correr'],
          medications: ['Ibuprofeno 400mg cada 8h', 'Pomada antiinflamatoria'],
          athleteId: createdAthletes[0].id,
        };

        const createdRecord = await medicalHistoryService.create(medicalRecord);
        console.log('✅ Registro médico creado');

        // Agregar progreso a la lesión
        const progressEntries = [
          {
            date: new Date('2025-09-15'),
            note: 'Lesión inicial. Dolor intenso, hinchazón',
            painLevel: 8,
          },
          {
            date: new Date('2025-09-20'),
            note: 'Mejora notable. Menos hinchazón',
            painLevel: 6,
          },
          {
            date: new Date('2025-09-25'),
            note: 'Puede caminar sin dolor',
            painLevel: 4,
          },
          {
            date: new Date('2025-10-01'),
            note: 'Inicio de ejercicios de rehabilitación',
            painLevel: 3,
          },
          {
            date: new Date('2025-10-08'),
            note: 'Casi sin dolor. Ejercicios avanzados',
            painLevel: 2,
          },
        ];

        for (const progress of progressEntries) {
          await medicalHistoryService.addProgress(createdRecord.id, progress);
        }
        console.log('✅ Progreso de lesión creado');
      }
    }

    console.log('🎉 Seed completado exitosamente!');
  } catch (error) {
    console.error('❌ Error durante el seed:', error);
  } finally {
    await app.close();
  }
}

seedDatabase();
