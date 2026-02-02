import fs from "fs";
import path from "path";
import { prisma } from "../src/db/prismaClient";
import { SALT_ROUNDS, SEED_CONFIG_DEVELOPMENT, SEED_CONFIG_PRODUCTION } from "../src/utils/constants";
import bcrypt from "bcryptjs";
import { Prisma, Role } from "@prisma/client";
import { faker } from '@faker-js/faker';
import { logger } from "../src/config/logger";



async function seedProduction() {
    logger.info('🌱 Running Production Seeding...');
    // Fetching user data from csv file...
    const csvPath = path.resolve(__dirname, SEED_CONFIG_PRODUCTION.CSV_PATH);

    if(!fs.existsSync(csvPath)){
        const errorMsg = `Critical: Production seed file not found at ${csvPath}`;
        logger.error(errorMsg);
        throw new Error(errorMsg);
    }
    const fileContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = fileContent.split('\n').filter(line => line.trim() !== '');
    const rows = lines.slice(1);
    const summary = { created: 0, updated: 0, errors: 0 };

    for (const row of rows) {
        const [email, firstName, lastName, role, password] = row.split(',').map(s => s.trim());

        if (!email || !role || !password) {
            logger.error(`⚠️ Skipping invalid row: ${row}`);
            summary.errors++;
            continue;
        }

        try {
            const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

            await prisma.user.upsert({
                where: { email },
                update: {
                    firstName,
                    lastName,
                    role: role as Role,
                },
                create: {
                    email,
                    firstName,
                    lastName,
                    role: role as Role,
                    passwordHash,
                },
            });
            
            summary.created++;
        } catch (error) {
            logger.error(`❌ Failed to sync user ${email}: ${error}`);
            summary.errors++;
        }
    }

    return summary;


}

async function seedDevelopment() {
    logger.info('🌱 Running Development Seeding...');
    const passwordHash = await bcrypt.hash('password123', SALT_ROUNDS);
    const uniqueEmails = new Set<string>();
    const usersToCreate: Prisma.UserCreateManyInput[] = [];

    for (let i = 0; i < SEED_CONFIG_DEVELOPMENT.TOTAL_USERS; i++) {
        let email = faker.internet.email().toLowerCase();
        
        // Ensuring unique email for record keeping
        while (uniqueEmails.has(email)) {
        email = faker.internet.email().toLowerCase();
        }
        uniqueEmails.add(email);

        let role: Role = Role.USER;
        if (i < SEED_CONFIG_DEVELOPMENT.ADMIN_COUNT) role = Role.ADMIN;
        else if (i < SEED_CONFIG_DEVELOPMENT.ADMIN_COUNT + SEED_CONFIG_DEVELOPMENT.MANAGER_COUNT) role = Role.MANAGER;

        usersToCreate.push({
        email,
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        passwordHash,
        role,
        });
    }

    const result = await prisma.user.createMany({
        data: usersToCreate,
        skipDuplicates: true,
    })

    return {
        requested: SEED_CONFIG_DEVELOPMENT.TOTAL_USERS,
        created: result.count,
        roles: {
        ADMIN: SEED_CONFIG_DEVELOPMENT.ADMIN_COUNT,
        MANAGER: SEED_CONFIG_DEVELOPMENT.MANAGER_COUNT,
        USER: result.count - SEED_CONFIG_DEVELOPMENT.ADMIN_COUNT - SEED_CONFIG_DEVELOPMENT.MANAGER_COUNT,
        }
    };

}

async function main(){
    const mode = process.env.SEED_MODE || process.env.NODE_ENV || 'development';
    logger.info(`🚀 Seeding process started for environment: ${mode.toUpperCase()}`);
    try{
        if(mode === 'development'){
            const summary = await seedDevelopment();
            logger.info('✅ Development Seeding Completed');
            logger.info('📈 Development Seed Summary:');
            // Wait 10ms for the logger to flush its buffer to the terminal
            await new Promise(resolve => setTimeout(resolve, 10));
            console.table(summary);
        } else if(mode === 'production'){
            const summary = await seedProduction();
            logger.info('✅ Production Seeding Completed');
            logger.info('📈 Production Seed Summary:');
            await new Promise(resolve => setTimeout(resolve, 10));
            console.table(summary);
        } 
        else {
            logger.info('ℹ️ No seeding configured for this environment.');
        }
    } catch (error) {
        logger.error(`❌ Seeding Failed: ${error}`);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}
    
main();
