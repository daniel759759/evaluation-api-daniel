import { prisma } from "../src/db/prismaClient";
import { SALT_ROUNDS, SEED_CONFIG } from "../src/utils/constants";
import bcrypt from "bcryptjs";
import { Prisma, Role } from "@prisma/client";
import { faker } from '@faker-js/faker';


async function seedDevelopment() {
    console.log('🌱 Running Development Seeding...');
    const passwordHash = await bcrypt.hash('password123', SALT_ROUNDS);
    const uniqueEmails = new Set<string>();
    const usersToCreate: Prisma.UserCreateManyInput[] = [];

    for (let i = 0; i < SEED_CONFIG.TOTAL_USERS; i++) {
        let email = faker.internet.email().toLowerCase();
        
        // Ensuring unique email for record keeping
        while (uniqueEmails.has(email)) {
        email = faker.internet.email().toLowerCase();
        }
        uniqueEmails.add(email);

        let role: Role = Role.USER;
        if (i < SEED_CONFIG.ADMIN_COUNT) role = Role.ADMIN;
        else if (i < SEED_CONFIG.ADMIN_COUNT + SEED_CONFIG.MANAGER_COUNT) role = Role.MANAGER;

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
        requested: SEED_CONFIG.TOTAL_USERS,
        created: result.count,
        roles: {
        ADMIN: SEED_CONFIG.ADMIN_COUNT,
        MANAGER: SEED_CONFIG.MANAGER_COUNT,
        USER: result.count - SEED_CONFIG.ADMIN_COUNT - SEED_CONFIG.MANAGER_COUNT,
        }
    };

}

async function main(){
    const mode = process.env.NODE_ENV || 'development';
    console.log(`🚀 Seeding for ${mode}...`);
    try{
        if(mode === 'development'){
            const summary = await seedDevelopment();
            console.log('✅ Development Seeding Completed');
            console.table(summary);
        } else {
            console.log('ℹ️ No seeding configured for this environment.');
        }
    } catch (error) {
        console.error('❌ Seeding Failed:', error);
        process.exit(1);
    } finally {
        await prisma.$disconnect();
    }
}
    
main();
