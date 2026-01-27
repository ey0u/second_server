import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    const adminPassword = await bcrypt.hash('password123', 10)
    const userPassword = await bcrypt.hash('password123', 10)

    // Create Admin
    const admin = await prisma.user.upsert({
        where: { email: 'admin@example.com' },
        update: {},
        create: {
            email: 'admin@example.com',
            name: 'Admin User',
            password: adminPassword,
            role: 'ADMIN',
        },
    })

    // Create Representative
    const rep = await prisma.user.upsert({
        where: { email: 'rep@region1.com' },
        update: {},
        create: {
            email: 'rep@region1.com',
            name: 'Region 1 Rep',
            password: userPassword,
            role: 'REPRESENTATIVE',
            region: 'Region 1',
        },
    })

    console.log({ admin, rep })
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
