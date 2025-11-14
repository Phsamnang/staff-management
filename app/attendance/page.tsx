'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { Check, X, Clock } from 'lucide-react'

interface StaffMember {
  id: number
  name: string
  email: string
  phone: string
  position: string
  department: string
  joinDate: string
}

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

export default function Attendance() {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([])
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [customClockInTime, setCustomClockInTime] = useState('')
  const [customClockOutTime, setCustomClockOutTime] = useState('')
  const [selectedStaffId, setSelectedStaffId] = useState<number | null>(null)

  useEffect(() => {
    const staffData = JSON.parse(localStorage.getItem('staff') || '[]')
    const attendanceData = JSON.parse(localStorage.getItem('attendance') || '[]')
    setStaff(staffData)
    setAttendance(attendanceData)
  }, [])

  const handleClockIn = (staffId: number, staffName: string, customTime?: string) => {
    const today = selectedDate
    const time = customTime || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    
    const existingIndex = attendance.findIndex(
      a => a.staffId === staffId && a.date === today
    )

    let newAttendance = [...attendance]
    
    if (existingIndex >= 0) {
      newAttendance[existingIndex] = {
        ...newAttendance[existingIndex],
        clockInTime: time,
        status: 'present',
      }
    } else {
      const record: AttendanceRecord = {
        id: Date.now().toString(),
        staffId,
        staffName,
        date: today,
        status: 'present',
        clockInTime: time,
      }
      newAttendance.push(record)
    }

    setAttendance(newAttendance)
    localStorage.setItem('attendance', JSON.stringify(newAttendance))
    setCustomClockInTime('')
    setSelectedStaffId(null)
  }

  const handleClockOut = (staffId: number, staffName: string, customTime?: string) => {
    const today = selectedDate
    const time = customTime || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    
    const existingIndex = attendance.findIndex(
      a => a.staffId === staffId && a.date === today
    )

    if (existingIndex >= 0) {
      const record = attendance[existingIndex]
      let totalHours = 0

      if (record.clockInTime) {
        const [inHour, inMin] = record.clockInTime.split(':').map(Number)
        const [outHour, outMin] = time.split(':').map(Number)
        totalHours = (outHour + outMin / 60) - (inHour + inMin / 60)
        if (totalHours < 0) totalHours += 24
      }

      let newAttendance = [...attendance]
      newAttendance[existingIndex] = {
        ...record,
        clockOutTime: time,
        totalHours: parseFloat(totalHours.toFixed(2)),
      }

      setAttendance(newAttendance)
      localStorage.setItem('attendance', JSON.stringify(newAttendance))
      setCustomClockOutTime('')
      setSelectedStaffId(null)
    }
  }

  const getTodayStatus = (staffId: number) => {
    return attendance.find(a => a.staffId === staffId && a.date === selectedDate)
  }

  const presentCount = attendance.filter(
    a => a.date === selectedDate && a.status === 'present'
  ).length

  const absentCount = attendance.filter(
    a => a.date === selectedDate && a.status === 'absent'
  ).length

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
            <Link href="/add-staff">
              <Button variant="outline">Add Staff</Button>
            </Link>
            <Link href="/report">
              <Button>Report</Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Date Selector and Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="bg-card border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Select Date</CardTitle>
            </CardHeader>
            <CardContent>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-3 py-2 border border-border bg-background text-foreground rounded-md"
              />
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Present</CardTitle>
              <Check className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{presentCount}</div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-medium text-foreground">Absent</CardTitle>
              <X className="h-5 w-5 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{absentCount}</div>
            </CardContent>
          </Card>
        </div>

        {/* Attendance Table */}
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-foreground">Attendance for {selectedDate}</CardTitle>
            <CardDescription className="text-muted-foreground">Clock in/out with custom time and track work hours</CardDescription>
          </CardHeader>
          <CardContent>
            {staff.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No staff members to mark attendance</p>
                <Link href="/add-staff">
                  <Button>Add Staff Members</Button>
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-foreground">Position</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Clock In</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Clock Out</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Hours</th>
                      <th className="text-center py-3 px-4 font-semibold text-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staff.map((member) => {
                      const status = getTodayStatus(member.id)
                      const showCustomClockIn = selectedStaffId === member.id && customClockInTime === ''
                      const showCustomClockOut = selectedStaffId === member.id && customClockOutTime === ''
                      
                      return (
                        <tr key={member.id} className="border-b border-border hover:bg-muted/50">
                          <td className="py-3 px-4 text-foreground">{member.name}</td>
                          <td className="py-3 px-4 text-foreground">{member.position}</td>
                          <td className="py-3 px-4 text-center">
                            {status?.clockInTime ? (
                              <span className="text-green-600 font-medium">{status.clockInTime}</span>
                            ) : (
                              <span className="text-muted-foreground text-xs">--:--:--</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {status?.clockOutTime ? (
                              <span className="text-blue-600 font-medium">{status.clockOutTime}</span>
                            ) : (
                              <span className="text-muted-foreground text-xs">--:--:--</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-center">
                            {status?.totalHours ? (
                              <span className="font-semibold text-foreground">{status.totalHours}h</span>
                            ) : (
                              <span className="text-muted-foreground text-xs">-</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2 justify-center flex-col">
                              {selectedStaffId === member.id && (
                                <div className="flex gap-2 mb-2 bg-muted p-2 rounded">
                                  <input
                                    type="time"
                                    value={customClockInTime}
                                    onChange={(e) => setCustomClockInTime(e.target.value)}
                                    className="px-2 py-1 border border-border bg-background text-foreground text-xs rounded"
                                    placeholder="HH:MM"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handleClockIn(member.id, member.name, customClockInTime ? customClockInTime + ':00' : undefined)}
                                    disabled={!customClockInTime}
                                    className="gap-1 text-xs"
                                  >
                                    Set
                                  </Button>
                                </div>
                              )}
                              {selectedStaffId === member.id && status?.clockInTime && (
                                <div className="flex gap-2 mb-2 bg-muted p-2 rounded">
                                  <input
                                    type="time"
                                    value={customClockOutTime}
                                    onChange={(e) => setCustomClockOutTime(e.target.value)}
                                    className="px-2 py-1 border border-border bg-background text-foreground text-xs rounded"
                                    placeholder="HH:MM"
                                  />
                                  <Button
                                    size="sm"
                                    onClick={() => handleClockOut(member.id, member.name, customClockOutTime ? customClockOutTime + ':00' : undefined)}
                                    disabled={!customClockOutTime}
                                    className="gap-1 text-xs"
                                  >
                                    Set
                                  </Button>
                                </div>
                              )}
                              <div className="flex gap-2 justify-center flex-wrap">
                                <Button
                                  size="sm"
                                  variant={status?.clockInTime && !status?.clockOutTime ? 'default' : 'outline'}
                                  onClick={() => {
                                    if (selectedStaffId === member.id) {
                                      setSelectedStaffId(null)
                                      setCustomClockInTime('')
                                    } else {
                                      setSelectedStaffId(member.id)
                                    }
                                  }}
                                  className="gap-1"
                                >
                                  <Clock className="h-4 w-4" />
                                  {selectedStaffId === member.id ? 'Cancel' : 'Clock In'}
                                </Button>
                                <Button
                                  size="sm"
                                  variant={status?.clockOutTime ? 'default' : 'outline'}
                                  onClick={() => handleClockOut(member.id, member.name)}
                                  disabled={!status?.clockInTime || status?.clockOutTime ? true : false}
                                  className="gap-1"
                                >
                                  <Clock className="h-4 w-4" />
                                  Clock Out
                                </Button>
                                <Button
                                  size="sm"
                                  variant={status?.status === 'absent' ? 'destructive' : 'outline'}
                                  onClick={() => handleMarkAbsent(member.id, member.name)}
                                  className="gap-1"
                                >
                                  <X className="h-4 w-4" />
                                  Absent
                                </Button>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  )

  function handleMarkAbsent(staffId: number, staffName: string) {
    const today = selectedDate
    const existingIndex = attendance.findIndex(
      a => a.staffId === staffId && a.date === today
    )

    let newAttendance = [...attendance]
    const record: AttendanceRecord = {
      id: Date.now().toString(),
      staffId,
      staffName,
      date: today,
      status: 'absent',
    }

    if (existingIndex >= 0) {
      newAttendance[existingIndex] = record
    } else {
      newAttendance.push(record)
    }

    setAttendance(newAttendance)
    localStorage.setItem('attendance', JSON.stringify(newAttendance))
  }
}
