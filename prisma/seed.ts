import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const adminPassword = await bcrypt.hash('password123', 10)
    const userPassword = await bcrypt.hash('password123', 10)

    // Create Regions first (required for the foreign key constraint)
    const region1 = await prisma.region.upsert({
        where: { name: 'Oromia' },
        update: {},
        create: {
            name: 'Oromia',
        },
    })

    const region2 = await prisma.region.upsert({
        where: { name: 'Amhara' },
        update: {},
        create: {
            name: 'Amhara',
        },
    })

    const region3 = await prisma.region.upsert({
        where: { name: 'Afar' },
        update: {},
        create: {
            name: 'Afar',
        },
    })

    console.log('Created regions:', { region1, region2, region3 })

    // Create Admin
    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            name: 'Admin User',
            password: adminPassword,
            role: 'ADMIN',
            // Admin doesn't need a region
        },
    })

    // Create Representative (now Region 1 exists)
    const rep = await prisma.user.upsert({
        where: { email: 'rep@region1.com' },
        update: {},
        create: {
            email: 'rep@region1.com',
            name: 'Region 1 Rep',
            password: userPassword,
            role: 'REPRESENTATIVE',
            region: 'Oromia', // This now references an existing region
        },
    })

    // Optional: Create another representative
    const rep2 = await prisma.user.upsert({
        where: { email: 'rep@region2.com' },
        update: {},
        create: {
            email: 'rep@region2.com',
            name: 'Region 2 Rep',
            password: userPassword,
            role: 'REPRESENTATIVE',
            region: 'Amhara',
        },
    })

    console.log('Created users:', { admin, rep, rep2 })
}

main()
    .then(async () => {
        await prisma.$disconnect()
    })
    .catch(async (e) => {
        console.error(e)
        await prisma.$disconnect()
        process.exit(1)
    })