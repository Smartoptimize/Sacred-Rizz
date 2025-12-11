import { Request, Response, NextFunction } from "express";
import { prisma } from "../db";

export function requireRole(roleCode: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.body;
    // For GET requests, try params or query if body is empty? 
    // User logic uses body. Let's support both for robustness or stick to body as requested.
    // If it's a GET, body might be empty.
    
    const uid = userId || (req.query.userId ? Number(req.query.userId) : null);

    if (!uid) return res.status(403).json({ error: "Missing user" });

    const user = await prisma.user.findUnique({
      where: { id: uid },
      include: { roles: true }
    });

    if (!user || !user.roles.some(r => r.code === roleCode)) {
      return res.status(403).json({ error: "Insufficient permissions" });
    }

    next();
  };
}
