'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Download, Filter } from 'lucide-react'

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

export default function Report() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [filteredAttendance, setFilteredAttendance] = useState<AttendanceRecord[]>([])
  const [filterDate, setFilterDate] = useState('')
  const [filterStaff, setFilterStaff] = useState('')

  useEffect(() => {
    const attendanceData = JSON.parse(localStorage.getItem('attendance') || '[]')
    setAttendance(attendanceData)
    setFilteredAttendance(attendanceData)
  }, [])

  useEffect(() => {
    let filtered = attendance

    if (filterDate) {
      filtered = filtered.filter(a => a.date === filterDate)
    }

    if (filterStaff) {
      filtered = filtered.filter(a => a.staffName.toLowerCase().includes(filterStaff.toLowerCase()))
    }

    setFilteredAttendance(filtered)
  }, [filterDate, filterStaff, attendance])

  const exportToCSV = () => {
    const headers = ['Staff Name', 'Date', 'Status', 'Clock In', 'Clock Out', 'Total Hours']
    const rows = filteredAttendance.map(record => [
      record.staffName,
      record.date,
      record.status,
      record.clockInTime || '-',
      record.clockOutTime || '-',
      record.totalHours ? `${record.totalHours}h` : '-'
    ])

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `attendance-report-${new Date().toISOString().split('T')[0]}.csv`
    a.click()
  }

  const totalHours = filteredAttendance.reduce((sum, record) => sum + (record.totalHours || 0), 0)
  const presentCount = filteredAttendance.filter(a => a.status === 'present').length
  const absentCount = filteredAttendance.filter(a => a.status === 'absent').length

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
            <Link href="/staff">
              <Button variant="outline">View Staff</Button>
            </Link>
            <Link href="/attendance">
              <Button variant="outline">Attendance</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Total Records</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{filteredAttendance.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Present</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{presentCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Absent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">{absentCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Total Hours</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{totalHours.toFixed(1)}h</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-8 bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Date</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-md"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-foreground block mb-2">Staff Name</label>
                <input
                  type="text"
                  placeholder="Search by name..."
                  value={filterStaff}
                  onChange={(e) => setFilterStaff(e.target.value)}
                  className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-md"
                />
              </div>
              <div className="flex items-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setFilterDate('')
                    setFilterStaff('')
                  }}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Table */}
        <Card className="bg-card border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-foreground">Attendance Report</CardTitle>
                <CardDescription className="text-muted-foreground">All staff attendance records with time tracking</CardDescription>
              </div>
              <Button onClick={exportToCSV} className="gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {filteredAttendance.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No records found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Staff Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Date</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Status</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Clock In</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Clock Out</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Total Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAttendance.map((record) => (
                      <tr key={record.id} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4 text-foreground">{record.staffName}</td>
                        <td className="py-3 px-4 text-foreground">{record.date}</td>
                        <td className="py-3 px-4 text-center">
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            record.status === 'present'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {record.status === 'present' ? 'Present' : 'Absent'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-center text-foreground">{record.clockInTime || '-'}</td>
                        <td className="py-3 px-4 text-center text-foreground">{record.clockOutTime || '-'}</td>
                        <td className="py-3 px-4 text-center text-foreground">{record.totalHours ? `${record.totalHours}h` : '-'}</td>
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
