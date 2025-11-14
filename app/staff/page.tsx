'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Trash2, Edit2 } from 'lucide-react'

interface StaffMember {
  id: number
  name: string
  email: string
  phone: string
  position: string
  department: string
  joinDate: string
}

export default function StaffList() {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const staffData = JSON.parse(localStorage.getItem('staff') || '[]')
    setStaff(staffData)
    setLoading(false)
  }, [])

  const handleDelete = (id: number) => {
    if (confirm('Are you sure you want to delete this staff member?')) {
      const updatedStaff = staff.filter(s => s.id !== id)
      setStaff(updatedStaff)
      localStorage.setItem('staff', JSON.stringify(updatedStaff))
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/">
            <h1 className="text-2xl font-bold text-foreground cursor-pointer hover:opacity-80">Staff Management</h1>
          </Link>
          <div className="flex gap-3">
            <Link href="/">
              <Button variant="outline">Dashboard</Button>
            </Link>
            <Link href="/add-staff">
              <Button>Add Staff</Button>
            </Link>
            <Link href="/attendance">
              <Button variant="outline">Attendance</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Staff Directory</CardTitle>
            <CardDescription className="text-muted-foreground">Total staff members: {staff.length}</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading...</div>
            ) : staff.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No staff members yet</p>
                <Link href="/add-staff">
                  <Button>Add First Staff Member</Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Position</th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Department</th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Join Date</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map((member) => (
                      <tr key={member.id} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4 text-foreground">{member.name}</td>
                        <td className="py-3 px-4 text-foreground">{member.email}</td>
                        <td className="py-3 px-4 text-foreground">{member.position}</td>
                        <td className="py-3 px-4 text-foreground">{member.department}</td>
                        <td className="py-3 px-4 text-foreground">{member.joinDate}</td>
                        <td className="py-3 px-4 text-center">
                          <div className="flex gap-2 justify-center">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(member.id)}
                              className="text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
