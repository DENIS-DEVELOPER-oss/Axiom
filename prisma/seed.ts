import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  // Create Organization
  const org = await prisma.organization.upsert({
    where: { slug: "synia-lab" },
    update: {},
    create: {
      name: "SYNIA LAB",
      slug: "synia-lab",
    },
  })

  // Create Users
  const adminPassword = await bcrypt.hash("admin123", 12)
  const asesorPassword = await bcrypt.hash("asesor123", 12)
  const clientePassword = await bcrypt.hash("cliente123", 12)

  const admin = await prisma.user.upsert({
    where: { email: "admin@synialab.com" },
    update: {},
    create: {
      name: "Admin SYNIA",
      email: "admin@synialab.com",
      hashedPassword: adminPassword,
      phone: "+51999000001",
    },
  })

  const asesor = await prisma.user.upsert({
    where: { email: "asesor@synialab.com" },
    update: {},
    create: {
      name: "Carlos Mendoza",
      email: "asesor@synialab.com",
      hashedPassword: asesorPassword,
      phone: "+51999000002",
    },
  })

  const cliente = await prisma.user.upsert({
    where: { email: "cliente@synialab.com" },
    update: {},
    create: {
      name: "Maria Garcia",
      email: "cliente@synialab.com",
      hashedPassword: clientePassword,
      phone: "+51999000003",
    },
  })

  // Create Memberships
  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: admin.id, organizationId: org.id } },
    update: {},
    create: { userId: admin.id, organizationId: org.id, role: "ADMIN" },
  })

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: asesor.id, organizationId: org.id } },
    update: {},
    create: { userId: asesor.id, organizationId: org.id, role: "ASESOR" },
  })

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: cliente.id, organizationId: org.id } },
    update: {},
    create: { userId: cliente.id, organizationId: org.id, role: "CLIENTE" },
  })

  // Create Client Users
  const clientePassword2 = await bcrypt.hash("cliente123", 12)

  const client1 = await prisma.user.upsert({
    where: { email: "contacto@unmsm.edu.pe" },
    update: {},
    create: {
      name: "Universidad Nacional Mayor de San Marcos",
      email: "contacto@unmsm.edu.pe",
      hashedPassword: clientePassword2,
      phone: "+5114521345",
    },
  })

  const client2 = await prisma.user.upsert({
    where: { email: "info@iic.org.pe" },
    update: {},
    create: {
      name: "Instituto de Investigacion Cientifica",
      email: "info@iic.org.pe",
      hashedPassword: clientePassword2,
      phone: "+5114789012",
    },
  })

  const client3 = await prisma.user.upsert({
    where: { email: "contacto@techsolutions.pe" },
    update: {},
    create: {
      name: "Empresa TechSolutions SAC",
      email: "contacto@techsolutions.pe",
      hashedPassword: clientePassword2,
      phone: "+5114567890",
    },
  })

  // Create Client Memberships
  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: client1.id, organizationId: org.id } },
    update: {},
    create: { userId: client1.id, organizationId: org.id, role: "CLIENTE" },
  })

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: client2.id, organizationId: org.id } },
    update: {},
    create: { userId: client2.id, organizationId: org.id, role: "CLIENTE" },
  })

  await prisma.membership.upsert({
    where: { userId_organizationId: { userId: client3.id, organizationId: org.id } },
    update: {},
    create: { userId: client3.id, organizationId: org.id, role: "CLIENTE" },
  })

  // Create Projects with new types and statuses
  const project1 = await prisma.project.create({
    data: {
      name: "Sistema de Gestion Academica",
      description: "Desarrollo de software para gestion academica universitaria",
      type: "SOFTWARE",
      status: "EN_PROCESO",
      budget: 8000,
      userId: client1.id,
      organizationId: org.id,
      startDate: new Date("2024-01-15"),
      endDate: new Date("2024-12-15"),
    },
  })

  const project2 = await prisma.project.create({
    data: {
      name: "Machine Learning en Salud Publica",
      description: "Articulo cientifico sobre aplicaciones de ML en salud publica",
      type: "ARTICULO",
      status: "ENVIADO",
      budget: 3000,
      userId: client2.id,
      organizationId: org.id,
      startDate: new Date("2024-03-01"),
      endDate: new Date("2024-09-30"),
    },
  })

  const project3 = await prisma.project.create({
    data: {
      name: "Capitulo: IA en la Educacion Peruana",
      description: "Capitulo de libro sobre inteligencia artificial aplicada a la educacion en Peru",
      type: "CAPITULO_LIBRO",
      status: "EN_PROCESO",
      budget: 4000,
      userId: client1.id,
      organizationId: org.id,
      startDate: new Date("2024-02-01"),
      endDate: new Date("2024-08-30"),
    },
  })

  const project4 = await prisma.project.create({
    data: {
      name: "Consultoria en Transformacion Digital",
      description: "Proyecto de consultoria para transformacion digital empresarial",
      type: "OTROS",
      status: "CONCLUIDO",
      budget: 5000,
      userId: client3.id,
      organizationId: org.id,
      startDate: new Date("2023-06-01"),
      endDate: new Date("2023-12-31"),
    },
  })

  // Create Tasks
  await prisma.task.createMany({
    data: [
      {
        title: "Diseno de base de datos",
        description: "Disenar el esquema de base de datos del sistema",
        status: "COMPLETADA",
        priority: "ALTA",
        projectId: project1.id,
        assigneeId: asesor.id,
        creatorId: admin.id,
        dueDate: new Date("2024-02-15"),
      },
      {
        title: "Desarrollo de API REST",
        description: "Implementar los endpoints de la API",
        status: "EN_PROGRESO",
        priority: "ALTA",
        projectId: project1.id,
        assigneeId: asesor.id,
        creatorId: admin.id,
        dueDate: new Date("2024-04-15"),
      },
      {
        title: "Desarrollo de frontend",
        description: "Implementar la interfaz de usuario",
        status: "PENDIENTE",
        priority: "MEDIA",
        projectId: project1.id,
        assigneeId: asesor.id,
        creatorId: admin.id,
        dueDate: new Date("2024-06-15"),
      },
      {
        title: "Recopilacion de datos",
        description: "Recopilar datos para el estudio de ML",
        status: "PENDIENTE",
        priority: "ALTA",
        projectId: project2.id,
        assigneeId: asesor.id,
        creatorId: admin.id,
        dueDate: new Date("2024-05-01"),
      },
    ],
  })

  // Create ProyectoParticipante records
  await prisma.proyectoParticipante.create({
    data: {
      projectId: project1.id,
      userId: client1.id,
      canAccessCertificate: false,
    },
  })

  await prisma.proyectoParticipante.create({
    data: {
      projectId: project2.id,
      userId: client2.id,
      canAccessCertificate: false,
    },
  })

  await prisma.proyectoParticipante.create({
    data: {
      projectId: project3.id,
      userId: client1.id,
      canAccessCertificate: false,
    },
  })

  // Concluded project: participants with certificate access
  await prisma.proyectoParticipante.create({
    data: {
      projectId: project4.id,
      userId: client3.id,
      canAccessCertificate: true,
    },
  })

  await prisma.proyectoParticipante.create({
    data: {
      projectId: project4.id,
      userId: client1.id,
      canAccessCertificate: true,
    },
  })

  // Create Cursos
  const curso1 = await prisma.curso.create({
    data: {
      title: "Metodologia de Investigacion Cientifica",
      description: "Curso completo de metodologia de investigacion para tesis de pregrado y posgrado",
      status: "PUBLICADO",
      category: "Investigacion",
      duration: "40 horas",
      price: 299,
      organizationId: org.id,
    },
  })

  const curso2 = await prisma.curso.create({
    data: {
      title: "Redaccion de Articulos Cientificos",
      description: "Aprende a redactar y publicar articulos en revistas indexadas",
      status: "PUBLICADO",
      category: "Publicacion",
      duration: "30 horas",
      price: 249,
      organizationId: org.id,
    },
  })

  // Enroll client user in curso
  await prisma.cursoUsuario.create({
    data: {
      cursoId: curso1.id,
      userId: cliente.id,
      progress: 35,
    },
  })

  // Create Articulos
  const articulo1 = await prisma.articulo.create({
    data: {
      title: "Aplicaciones de Deep Learning en Diagnostico Medico",
      abstract: "Este articulo revisa las aplicaciones actuales de deep learning en el diagnostico medico asistido por computadora",
      status: "EN_REVISION",
      journal: "Revista Peruana de Computacion",
      organizationId: org.id,
    },
  })

  await prisma.articuloUsuario.create({
    data: {
      articuloId: articulo1.id,
      userId: asesor.id,
      role: "AUTOR",
    },
  })

  // Create Payments linked to projects
  await prisma.payment.createMany({
    data: [
      {
        amount: 4000,
        currency: "PEN",
        status: "PAGADO",
        method: "Transferencia",
        description: "Primer pago - Sistema Gestion Academica",
        userId: client1.id,
        organizationId: org.id,
        projectId: project1.id,
      },
      {
        amount: 2000,
        currency: "PEN",
        status: "PAGADO",
        method: "Transferencia",
        description: "Segundo pago - Sistema Gestion Academica",
        userId: client1.id,
        organizationId: org.id,
        projectId: project1.id,
      },
      {
        amount: 2000,
        currency: "PEN",
        status: "PENDIENTE",
        description: "Tercer pago - Sistema Gestion Academica",
        userId: client1.id,
        organizationId: org.id,
        projectId: project1.id,
      },
      {
        amount: 1500,
        currency: "PEN",
        status: "PENDIENTE",
        description: "Primer pago - Articulo ML Salud",
        userId: client2.id,
        organizationId: org.id,
        projectId: project2.id,
      },
      {
        amount: 2000,
        currency: "PEN",
        status: "PAGADO",
        method: "Deposito",
        description: "Pago parcial - Capitulo IA Educacion",
        userId: client1.id,
        organizationId: org.id,
        projectId: project3.id,
      },
      {
        amount: 5000,
        currency: "PEN",
        status: "PAGADO",
        method: "Transferencia",
        description: "Pago total - Consultoria Digital",
        userId: client3.id,
        organizationId: org.id,
        projectId: project4.id,
      },
    ],
  })

  console.log("Seed completado exitosamente!")
  console.log("Usuarios creados:")
  console.log("  Admin: admin@synialab.com / admin123")
  console.log("  Asesor: asesor@synialab.com / asesor123")
  console.log("  Cliente: cliente@synialab.com / cliente123")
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
