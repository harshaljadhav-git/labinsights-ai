"use server";

import { signIn } from "@/lib/auth";
import { AuthError } from "next-auth";
import { prisma } from "@/lib/prisma";
import * as argon2 from "argon2";
import { z } from "zod";
import { LoginSchema, RegisterSchema } from "@labinsight/types";

export async function loginAction(
  values: z.infer<typeof LoginSchema>
) {
  const validatedFields = LoginSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields" };
  }

  const { email, password } = validatedFields.data;

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    return { success: "Logged in successfully" };
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid credentials" };
        default:
          return { error: "Something went wrong" };
      }
    }
    throw error;
  }
}

export async function registerAction(
  values: z.infer<typeof RegisterSchema>
) {
  const validatedFields = RegisterSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields" };
  }

  const { email, password, name } = validatedFields.data;

  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    return { error: "Email already in use" };
  }

  const hashedPassword = await argon2.hash(password);

  await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
    },
  });

  return { success: "User created successfully. You can now login." };
}

const ForgotPasswordSchema = z.object({
  email: z.string().email(),
});

export async function forgotPasswordAction(
  values: z.infer<typeof ForgotPasswordSchema>
) {
  const validatedFields = ForgotPasswordSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid email" };
  }

  // In a real app, generate a reset token and send an email
  // For demo/now, we'll just return success
  
  // Simulate delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  return { success: "If an account exists, a reset link has been sent." };
}
