import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { queryOne, query } from '../db/index'

const usePg = (process.env.DATABASE_URL ?? '').startsWith('postgresql://')

export interface AuthUser {
  id: string
  username: string
  fullName: string
  role: string
  assignedClasses: string[]
}

export interface AuthRequest extends Request {
  user?: AuthUser
}

export function authenticate(req: AuthRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' })
  }
  const token = header.slice(7)
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as { sub: string }

    queryOne<any>(
      `SELECT id, username, full_name, role, is_active FROM users WHERE id = $1`,
      [payload.sub]
    ).then(async (user) => {
      if (!user) return res.status(401).json({ success: false, message: 'User not found' })

      // is_active check works for both PostgreSQL (boolean) and SQLite (integer)
      if (user.is_active === false || user.is_active === 0) {
        return res.status(401).json({ success: false, message: 'Account is inactive' })
      }

      // Fetch assigned classes separately — works on both PG and SQLite
      const assignments = await query<{ class_id: string }>(
        `SELECT class_id FROM teacher_assignments WHERE ustad_id = $1`,
        [user.id]
      )

      req.user = {
        id:              user.id,
        username:        user.username,
        fullName:        user.full_name,
        role:            user.role,
        assignedClasses: assignments.map((a) => a.class_id),
      }
      next()
    }).catch(() => res.status(500).json({ success: false, message: 'Auth error' }))

  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' })
  }
}

export function requireRole(...roles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions' })
    }
    next()
  }
}

export const isAdmin        = requireRole('super_admin', 'admin')
export const isAdminOrUstad = requireRole('super_admin', 'admin', 'ustad', 'accounts_clerk')
