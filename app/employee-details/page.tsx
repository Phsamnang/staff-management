'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { BarChart3, TrendingUp, Clock, Calendar } from 'lucide-react'

interface AttendanceRecord {
  id: string
  staffId: number
  staffName: string
  date: string
  status: 'present' | 'absent'
  clockInTime?: string
  clockOutTime?: string
  totalHours?: number
}

interface StaffMember {
  id: number
  name: string
  email: string
  phone: string
  position: string
  department: string
  joinDate: string
}

export default function EmployeeDetails() {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [selectedStaffId, setSelectedStaffId] = useState<number | null>(null)
  const [filterMonth, setFilterMonth] = useState(new Date().toISOString().slice(0, 7))

  useEffect(() => {
    const staffData = JSON.parse(localStorage.getItem('staff') || '[]')
    const attendanceData = JSON.parse(localStorage.getItem('attendance') || '[]')
    setStaff(staffData)
    setAttendance(attendanceData)
    if (staffData.length > 0) {
      setSelectedStaffId(staffData[0].id)
    }
  }, [])

  const getEmployeeStats = (staffId: number) => {
    const employeeRecords = attendance.filter(a => a.staffId === staffId && a.date.startsWith(filterMonth))
    
    return {
      totalPresent: employeeRecords.filter(a => a.status === 'present').length,
      totalAbsent: employeeRecords.filter(a => a.status === 'absent').length,
      totalHours: employeeRecords.reduce((sum, a) => sum + (a.totalHours || 0), 0),
      averageHours: employeeRecords.length > 0 
        ? (employeeRecords.reduce((sum, a) => sum + (a.totalHours || 0), 0) / employeeRecords.filter(a => a.status === 'present').length).toFixed(2)
        : '0',
      records: employeeRecords.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    }
  }

  const selectedEmployee = staff.find(s => s.id === selectedStaffId)
  const stats = selectedStaffId ? getEmployeeStats(selectedStaffId) : null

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
            <Link href="/attendance">
              <Button variant="outline">Attendance</Button>
            </Link>
            <Link href="/report">
              <Button variant="outline">Report</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Employee Details</h1>
          <p className="text-muted-foreground">View detailed attendance and work hour information for each employee</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Employee List */}
          <div className="lg:col-span-1">
            <Card className="bg-card border-border sticky top-6">
              <CardHeader>
                <CardTitle className="text-foreground">Staff Members</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {staff.length === 0 ? (
                    <p className="text-muted-foreground text-sm">No staff members</p>
                  ) : (
                    staff.map(member => (
                      <button
                        key={member.id}
                        onClick={() => setSelectedStaffId(member.id)}
                        className={`w-full text-left px-3 py-2 rounded-md transition-colors ${
                          selectedStaffId === member.id
                            ? 'bg-primary text-primary-foreground'
                            : 'hover:bg-muted text-foreground'
                        }`}
                      >
                        <div className="font-medium text-sm">{member.name}</div>
                        <div className="text-xs opacity-75">{member.position}</div>
                      </button>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {selectedEmployee && stats ? (
              <>
                {/* Employee Header */}
                <Card className="mb-6 bg-card border-border">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-3xl text-foreground">{selectedEmployee.name}</CardTitle>
                        <CardDescription className="text-muted-foreground mt-2">
                          {selectedEmployee.position} • {selectedEmployee.department}
                        </CardDescription>
                        <div className="flex gap-6 mt-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Email:</span>
                            <span className="text-foreground ml-2">{selectedEmployee.email}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Phone:</span>
                            <span className="text-foreground ml-2">{selectedEmployee.phone}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Joined:</span>
                            <span className="text-foreground ml-2">{selectedEmployee.joinDate}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                </Card>

                {/* Month Filter and Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-foreground">Filter by Month</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <input
                        type="month"
                        value={filterMonth}
                        onChange={(e) => setFilterMonth(e.target.value)}
                        className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-md"
                      />
                    </CardContent>
                  </Card>
                  <Card className="bg-card border-border" />
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Present Days
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-green-600">{stats.totalPresent}</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        Absent Days
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-red-600">{stats.totalAbsent}</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Total Hours
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-blue-600">{stats.totalHours.toFixed(1)}h</div>
                    </CardContent>
                  </Card>

                  <Card className="bg-card border-border">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm font-medium text-foreground flex items-center gap-2">
                        <TrendingUp className="h-4 w-4" />
                        Average Hours
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-purple-600">{stats.averageHours}h</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Detailed Records Table */}
                <Card className="bg-card border-border">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-foreground flex items-center gap-2">
                          <BarChart3 className="h-5 w-5" />
                          Attendance Records
                        </CardTitle>
                        <CardDescription className="text-muted-foreground">
                          {filterMonth} - Showing {stats.records.length} records
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {stats.records.length === 0 ? (
                      <div className="text-center py-12">
                        <p className="text-muted-foreground">No records for this period</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left py-3 px-4 font-semibold text-foreground">Date</th>
                              <th className="text-center py-3 px-4 font-semibold text-foreground">Status</th>
                              <th className="text-center py-3 px-4 font-semibold text-foreground">Clock In</th>
                              <th className="text-center py-3 px-4 font-semibold text-foreground">Clock Out</th>
                              <th className="text-center py-3 px-4 font-semibold text-foreground">Work Hours</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stats.records.map((record) => (
                              <tr key={record.id} className="border-b border-border hover:bg-muted/50">
                                <td className="py-3 px-4 text-foreground font-medium">{record.date}</td>
                                <td className="py-3 px-4 text-center">
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    record.status === 'present'
                                      ? 'bg-green-100 text-green-800'
                                      : 'bg-red-100 text-red-800'
                                  }`}>
                                    {record.status === 'present' ? 'Present' : 'Absent'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-center text-foreground">
                                  {record.clockInTime || '-'}
                                </td>
                                <td className="py-3 px-4 text-center text-foreground">
                                  {record.clockOutTime || '-'}
                                </td>
                                <td className="py-3 px-4 text-center font-semibold text-foreground">
                                  {record.totalHours ? `${record.totalHours}h` : '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="bg-card border-border">
                <CardContent className="py-12">
                  <div className="text-center">
                    <p className="text-muted-foreground">Select an employee to view details</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
