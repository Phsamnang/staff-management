'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Clock, CheckSquare } from 'lucide-react'
import Link from 'next/link'

export default function Dashboard() {
  const [staffCount, setStaffCount] = useState(0)
  const [todayAttendance, setTodayAttendance] = useState(0)
  const [presentCount, setPresentCount] = useState(0)

  useEffect(() => {
    const staff = JSON.parse(localStorage.getItem('staff') || '[]')
    const attendance = JSON.parse(localStorage.getItem('attendance') || '[]')
    const today = new Date().toISOString().split('T')[0]
    
    setStaffCount(staff.length)
    const todayRecords = attendance.filter((a: { date: string }) => a.date === today)
    setTodayAttendance(todayRecords.length)
    setPresentCount(todayRecords.filter((a: { status: string }) => a.status === 'present').length)
  }, [])

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-foreground">Staff Management</h1>
          <div className="flex gap-3">
            <Link href="/staff">
              <Button variant="outline">View Staff</Button>
            </Link>
            <Link href="/add-staff">
              <Button>Add Staff</Button>
            </Link>
            <Link href="/attendance">
              <Button variant="outline">Attendance</Button>
            </Link>
            <Link href="/employee-details">
              <Button variant="outline">Employee Details</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Staff Card */}
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Total Staff</CardTitle>
              <Users className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{staffCount}</div>
              <p className="text-xs text-muted-foreground mt-2">Employees in system</p>
            </CardContent>
          </Card>

          {/* Today's Attendance Card */}
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Today's Check-ins</CardTitle>
              <Clock className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{todayAttendance}</div>
              <p className="text-xs text-muted-foreground mt-2">Checked in today</p>
            </CardContent>
          </Card>

          {/* Present Count Card */}
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Present Today</CardTitle>
              <CheckSquare className="h-5 w-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{presentCount}</div>
              <p className="text-xs text-muted-foreground mt-2">Marked as present</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mt-8 bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Quick Actions</CardTitle>
            <CardDescription className="text-muted-foreground">Manage your staff and attendance efficiently</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Link href="/add-staff" className="w-full">
              <Button className="w-full" size="lg">
                Add New Staff Member
              </Button>
            </Link>
            <Link href="/staff" className="w-full">
              <Button variant="outline" className="w-full" size="lg">
                View All Staff
              </Button>
            </Link>
            <Link href="/attendance" className="w-full">
              <Button variant="outline" className="w-full" size="lg">
                Check Attendance
              </Button>
            </Link>
            <Link href="/employee-details" className="w-full">
              <Button variant="outline" className="w-full" size="lg">
                Employee Details
              </Button>
            </Link>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
