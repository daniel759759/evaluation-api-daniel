import request from "supertest";
import { createApp } from "../../app";
import { prisma } from "../../db/prismaClient";
import { SALT_ROUNDS } from "../../utils/constants";
import bcrypt from "bcryptjs";

const app = createApp();

describe("UserSettings Integration (via Auth Flow)", () => {
  const password = "Password123!";
  
  const userA = { email: `owner@test.com`, id: "" , token: "" };
  const userB = { email: `stranger@test.com`, id: "" , token: "" };
  const admin = { email: `admin@test.com`, id: "" , token: "" };

  afterAll(async () => {
    // Only delete what we actually created in this suite
    // Cascading delete in Prisma handles the UserSettings automatically
    await prisma.user.deleteMany({
      where: {
        email: { in: [userA.email, userB.email, admin.email] }
      }
    });
    await prisma.$disconnect();
  });

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    // Register & Login Persona A

    await request(app).post("/auth/register").send({
      email: userA.email, password, firstName: "Owner", lastName: "User"
    });
    const loginA = await request(app).post("/auth/login").send({ email: userA.email, password });
    userA.token = loginA.body.data.tokens.accessToken;
    userA.id = loginA.body.data.user.id;

    // 3. Register & Login Persona B

    await request(app).post("/auth/register").send({
      email: userB.email, password, firstName: "Stranger", lastName: "User"
    });
    const loginB = await request(app).post("/auth/login").send({ email: userB.email, password });
    userB.token = loginB.body.data.tokens.accessToken;
    userB.id = loginB.body.data.user.id;

    // 4. Create Admin

    const adminRecord = await prisma.user.create({
      data: { email: admin.email, passwordHash: passwordHash, role: "ADMIN" }
    });
    const loginAdmin = await request(app).post("/auth/login").send({ email: admin.email, password: password }); 
    admin.token = loginAdmin.body.data.tokens.accessToken;
  });

  describe("Access Control Logic", () => {
    it("should allow User A to GET their own settings (Implicit Upsert)", async () => {
         console.log("Running Access Control Logic Tests", userA, userB, admin);

        const res = await request(app)
        .get(`/users/${userA.id}/settings`)
        .set("Authorization", `Bearer ${userA.token}`);
        console.log(res.body);
        console.log(res.status);
      expect(res.status).toBe(200);
      expect(res.body.userId).toBe(userA.id);
      expect(res.body.theme).toBe("light"); 
    });

    it("should return 403 when User B tries to GET User A's settings", async () => {
      const res = await request(app)
        .get(`/users/${userA.id}/settings`)
        .set("Authorization", `Bearer ${userB.token}`);

      expect(res.status).toBe(403);
    });

    it("should allow ADMIN to PUT changes to User A's settings", async () => {
      const res = await request(app)
        .put(`/users/${userA.id}/settings`)
        .set("Authorization", `Bearer ${admin.token}`)
        .send({ theme: "dark", notificationsEnabled: false });

      expect(res.status).toBe(200);
      expect(res.body.theme).toBe("dark");
    });

    it("should return 400 when User A sends invalid theme 'blue'", async () => {
      const res = await request(app)
        .put(`/users/${userA.id}/settings`)
        .set("Authorization", `Bearer ${userA.token}`)
        .send({ theme: "blue" });

      expect(res.status).toBe(400);
    });
  });
});