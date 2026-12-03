# HRMS System - Complete Documentation

## Table of Contents

1. [Overview](#overview)
2. [Getting Started](#getting-started)
3. [User Roles](#user-roles)
4. [Features](#features)
5. [User Guide](#user-guide)
6. [API Documentation](#api-documentation)
7. [Database Schema](#database-schema)
8. [Architecture](#architecture)
9. [Security](#security)
10. [Troubleshooting](#troubleshooting)

---

## Overview

### What is HRMS?

The Human Resource Management System (HRMS) is a comprehensive web application designed to streamline employee management, attendance tracking, leave management, and holiday management for organizations.

### Key Capabilities

- **Real-time Attendance Tracking**: Track employee check-ins and check-outs in real-time
- **Leave Management**: Manage paid leaves, sick leaves, and casual leaves
- **Holiday Calendar**: Maintain company holidays and optional holidays
- **Role-based Access**: Different permissions for Admin, HR, and Employees
- **Analytics Dashboard**: Visual insights into attendance, leaves, and workforce metrics
- **Configurable Settings**: Customize working hours, leave policies, and more

### Technology Stack

- **Frontend**: Next.js 16 with React 19 and TypeScript
- **Styling**: Tailwind CSS v4
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js v5
- **Real-time**: Server-Sent Events (SSE)
- **Charts**: Recharts library

---

## Getting Started

### Prerequisites

- Node.js 20+ installed
- PostgreSQL database
- pnpm package manager (or npm/yarn)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd demo-app

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local

# Configure your database URL and other settings in .env.local
# DATABASE_URL="postgresql://user:password@localhost:5432/hrms_db"
# NEXTAUTH_SECRET="your-secret-key"
# NEXTAUTH_URL="http://localhost:3000"

# Generate Prisma client
pnpm prisma generate

# Run database migrations
pnpm prisma migrate dev

# Seed the database (optional)
pnpm prisma db seed

# Start the development server
pnpm dev
```

### Initial Setup

1. **Create Admin Account**: The first user created should be an admin
2. **Configure Company Settings**: Set working hours, weekly offs, and check-in/out times
3. **Add Holidays**: Add annual company holidays
4. **Add Employees**: Create employee accounts with appropriate roles

---

## User Roles

### Admin

**Permissions**:

- Full access to all features
- Manage employees (create, update, delete)
- Configure company settings
- Manage holidays
- Approve/reject leave requests
- View all reports and analytics
- Manage user roles

**Use Cases**:

- System configuration
- User management
- Strategic decision making based on analytics

### HR (Human Resources)

**Permissions**:

- Manage employee information
- Approve/reject leave requests
- View attendance records
- Manage holidays
- Generate reports
- Cannot modify company settings
- Cannot change user roles

**Use Cases**:

- Daily HR operations
- Leave management
- Attendance monitoring
- Employee support

### Employee

**Permissions**:

- Check-in and check-out
- View own attendance records
- Apply for leaves
- View leave balance
- View company holidays
- Update own profile (limited fields)

**Use Cases**:

- Daily attendance marking
- Leave applications
- Personal records access

---

## Features

### 1. Authentication System

#### Login

- Email and password authentication
- Secure session management
- Remember me functionality
- Password reset via email

#### Security Features

- Password hashing with bcrypt
- JWT-based sessions
- CSRF protection
- Rate limiting on login attempts
- Account lockout after 5 failed attempts

---

### 2. Dashboard

#### Admin Dashboard

**Widgets**:

- Total Employees count
- Present Today count
- On Leave Today count
- Absent Today count
- Department-wise distribution chart
- Weekly attendance trend
- Leave request pending count
- Recent activities feed

**Quick Actions**:

- Add new employee
- Mark holiday
- View reports
- System settings

#### HR Dashboard

**Widgets**:

- Today's attendance summary
- Pending leave approvals
- Recent check-ins/check-outs
- Department-wise metrics
- Monthly attendance trends

**Quick Actions**:

- Approve/reject leaves
- Add employee
- Mark attendance (manual correction)

#### Employee Dashboard

**Widgets**:

- Personal attendance summary (This month)
- Leave balance card
- Upcoming holidays
- Recent check-ins/check-outs
- Monthly calendar view

**Quick Actions**:

- Check-in/Check-out button
- Apply for leave
- View attendance history

---

### 3. Attendance Management

#### Check-in Process

1. Employee clicks "Check-in" button
2. System records timestamp and location (if enabled)
3. Status changes to "Present"
4. Real-time update to all connected dashboards

**Business Rules**:

- Check-in allowed only once per day
- Late threshold: 15 minutes after official start time
- Early check-in: Up to 30 minutes before start time
- Location verification (optional): Within X meters of office

#### Check-out Process

1. Employee clicks "Check-out" button
2. System records timestamp
3. Calculates total work hours
4. Updates attendance status

**Business Rules**:

- Check-out requires prior check-in
- Auto check-out at midnight if not checked out
- Minimum work hours for full-day: 8 hours (configurable)
- Half-day threshold: 4 hours

#### Attendance Status Types

- **PRESENT**: Checked in on time
- **LATE**: Checked in after threshold
- **HALF_DAY**: Less than full work hours
- **ABSENT**: No check-in for the day
- **ON_LEAVE**: Approved leave

#### Manual Attendance (HR/Admin)

- Correct attendance errors
- Mark attendance for employees who forgot to check-in
- Adjust work hours
- Add notes for manual entries

---

### 4. Leave Management

#### Leave Types

1. **Paid Leave (Annual Leave)**
   - Default allocation: 12 days/year
   - Can be carried forward (up to 5 days)
   - Encashment allowed at year-end
   - Requires 2 days advance notice

2. **Sick Leave**
   - Default allocation: 10 days/year
   - Medical certificate required for >3 consecutive days
   - Cannot be carried forward
   - No encashment

3. **Casual Leave**
   - Default allocation: 8 days/year
   - Cannot be carried forward
   - Cannot be combined with other leaves
   - Same-day application allowed (emergency)

#### Leave Request Process

**For Employees**:

1. Navigate to "Apply Leave" section
2. Select leave type
3. Choose start and end dates
4. Enter reason
5. Submit request
6. Track status in "My Leaves" section

**Validation Rules**:

- Cannot apply for past dates (except emergency)
- Cannot exceed available balance
- Cannot overlap with existing approved leaves
- Weekend/holidays excluded from count
- Minimum notice period enforcement

**For HR/Admin**:

1. View pending leave requests
2. Review employee's leave history
3. Check team availability
4. Approve or reject with comments
5. Notification sent to employee

#### Leave Balance Calculation

```
Available Balance = Allocated - Used - Pending Approval
```

Example:

- Allocated Paid Leaves: 12
- Used: 5
- Pending Approval: 2
- Available: 5

#### Leave Calendar View

- Monthly calendar showing:
  - Own leaves (Employee)
  - Team leaves (HR/Admin)
  - Company holidays
  - Color-coded by leave type

---

### 5. Holiday Management

#### Adding Holidays (Admin/HR)

1. Navigate to "Holidays" section
2. Click "Add Holiday"
3. Fill in:
   - Holiday name
   - Date
   - Description
   - Type (Mandatory/Optional)
4. Save

#### Holiday Types

- **Mandatory**: All employees off
- **Optional**: Employee's choice (limited per year)

#### Import Holidays

- Bulk upload via CSV
- Format: `Name,Date,Description,Type`
- Validation for duplicate dates

#### Holiday List View

- Annual calendar view
- List view with filters
- Export to PDF/CSV
- Share holiday calendar

---

### 6. Employee Management

#### Employee Profile Fields

**Basic Information**:

- Full Name
- Employee ID (auto-generated)
- Email
- Phone Number
- Date of Birth
- Gender

**Employment Details**:

- Department
- Designation
- Joining Date
- Employment Type (Full-time/Part-time/Contract)
- Reporting Manager

**Leave Configuration**:

- Custom leave allocation (override defaults)
- Leave carry-forward rules

#### Adding Employee (Admin/HR)

1. Navigate to "Employees" section
2. Click "Add Employee"
3. Fill in employee details
4. Set role (Employee/HR/Admin)
5. System sends welcome email with credentials
6. Employee sets password on first login

#### Employee Status

- **Active**: Currently employed
- **Inactive**: Left the organization
- **On Notice**: Serving notice period

---

### 7. Reports and Analytics

#### Attendance Reports

**Daily Attendance Report**

- Date selection
- Status breakdown (Present/Absent/Late/On Leave)
- Export to Excel/PDF
- Email scheduled reports

**Monthly Attendance Summary**

- Department-wise attendance percentage
- Individual employee attendance
- Late arrivals tracking
- Average work hours

**Custom Reports**

- Date range selection
- Multiple filters (department, employee, status)
- Graphical visualization
- Comparison with previous periods

#### Leave Reports

**Leave Utilization Report**

- Leave type-wise usage
- Department-wise trends
- Peak leave periods
- Leave balance summary

**Leave Pattern Analysis**

- Frequent leave takers
- Leave clustering (multiple employees on same dates)
- Leave approval/rejection statistics

#### Dashboard Analytics

**Charts and Visualizations**:

1. **Attendance Trend**: Line chart showing daily attendance over time
2. **Leave Distribution**: Pie chart of leave types used
3. **Department Comparison**: Bar chart of attendance by department
4. **Working Hours**: Average work hours per employee
5. **Punctuality**: On-time vs late check-ins

---

### 8. Company Settings (Admin Only)

#### Working Hours Configuration

- **Daily Work Hours**: 8 hours (default)
- **Check-in Time**: 09:00 AM
- **Check-out Time**: 06:00 PM
- **Late Threshold**: 15 minutes
- **Weekly Off Days**: Saturday, Sunday (configurable)

#### Leave Policy Settings

- **Annual Leave Allocation**: 12 days
- **Sick Leave Allocation**: 10 days
- **Casual Leave Allocation**: 8 days
- **Carry Forward**: Enabled/Disabled per leave type
- **Max Carry Forward**: 5 days
- **Encashment**: Enabled/Disabled

#### Attendance Settings

- **Auto Check-out Time**: Midnight
- **Location Tracking**: Enabled/Disabled
- **Geofence Radius**: 500 meters
- **Half-Day Threshold**: 4 hours
- **Manual Attendance**: Allowed/Not Allowed

---

## User Guide

### For Employees

#### Daily Workflow

**Morning**:

1. Log in to HRMS
2. Click "Check-in" button on dashboard
3. System confirms check-in with timestamp

**During Day**:

- View today's schedule
- Check upcoming holidays
- Apply for future leaves if needed

**Evening**:

1. Click "Check-out" button
2. System shows total hours worked
3. Log out

#### Applying for Leave

**Step-by-step**:

1. Click "Apply Leave" on dashboard
2. Select leave type from dropdown
3. Choose start date using date picker
4. Choose end date
5. System auto-calculates number of days
6. Enter reason (minimum 10 characters)
7. Click "Submit"
8. Receive confirmation

**Tips**:

- Apply in advance for better approval chances
- Check team calendar to avoid conflicts
- For emergency, contact HR directly

#### Viewing Attendance History

1. Navigate to "My Attendance"
2. Select month and year
3. View calendar with color-coded days:
   - Green: Present
   - Red: Absent
   - Yellow: Late
   - Blue: On Leave
4. Click on any day to see details
5. Export as PDF if needed

### For HR

#### Managing Leave Requests

**Approval Process**:

1. Navigate to "Leave Requests"
2. Filter by "Pending" status
3. Click on request to view details:
   - Employee information
   - Leave type and duration
   - Reason
   - Current leave balance
   - Team availability
4. Add internal notes if needed
5. Click "Approve" or "Reject"
6. If rejecting, provide reason
7. Employee receives email notification

**Best Practices**:

- Process requests within 24-48 hours
- Check team coverage before approving
- Maintain consistency in decision-making
- Document rejection reasons clearly

#### Attendance Monitoring

**Daily Tasks**:

1. Check "Today's Attendance" report at 10 AM
2. Follow up with employees who haven't checked in
3. Review late arrivals
4. Handle manual attendance requests

**Monthly Tasks**:

1. Generate monthly attendance report
2. Identify patterns (frequent absences, late arrivals)
3. Discuss with managers if needed
4. Prepare data for payroll

### For Admins

#### System Configuration

**Initial Setup**:

1. Configure company settings
2. Set up departments
3. Define leave policies
4. Import employee data
5. Add holidays for the year

**Regular Maintenance**:

1. Review user roles and access
2. Monitor system usage
3. Check for security alerts
4. Update policies as needed

#### User Management

**Adding Users**:

1. Go to "Employees" → "Add New"
2. Fill in all required fields
3. Assign appropriate role
4. Set initial leave balances
5. Send welcome email

**Deactivating Users**:

1. Navigate to employee profile
2. Click "Deactivate"
3. System archives all data
4. Employee loses access immediately
5. Data retained for records

---

## API Documentation

### Authentication APIs

#### POST /api/auth/login

**Description**: Authenticate user and create session

**Request Body**:

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "user_id",
      "email": "user@example.com",
      "name": "John Doe",
      "role": "EMPLOYEE"
    },
    "token": "jwt_token"
  }
}
```

**Error Responses**:

- 401: Invalid credentials
- 429: Too many attempts (rate limited)

---

#### POST /api/auth/logout

**Description**: Destroy user session

**Response**:

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### Employee APIs

#### GET /api/employees

**Description**: Get list of all employees (Admin/HR only)

**Query Parameters**:

- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `department`: Filter by department
- `status`: Filter by status (active/inactive)
- `search`: Search by name or email

**Response**:

```json
{
  "success": true,
  "data": {
    "employees": [...],
    "total": 50,
    "page": 1,
    "totalPages": 5
  }
}
```

---

#### GET /api/employees/[id]

**Description**: Get employee details

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "emp_123",
    "name": "John Doe",
    "email": "john@example.com",
    "employeeId": "EMP001",
    "department": "Engineering",
    "designation": "Software Engineer",
    "joiningDate": "2024-01-15T00:00:00.000Z",
    "role": "EMPLOYEE",
    "isActive": true
  }
}
```

---

#### POST /api/employees

**Description**: Create new employee (Admin/HR only)

**Request Body**:

```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "department": "Marketing",
  "designation": "Marketing Manager",
  "joiningDate": "2025-01-01",
  "role": "EMPLOYEE"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "emp_124",
    "employeeId": "EMP002",
    "message": "Employee created successfully"
  }
}
```

---

### Attendance APIs

#### POST /api/attendance/check-in

**Description**: Record employee check-in

**Request Body**:

```json
{
  "location": {
    "latitude": 28.6139,
    "longitude": 77.209
  }
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "att_123",
    "checkIn": "2025-12-29T09:05:00.000Z",
    "status": "PRESENT"
  }
}
```

**Error Responses**:

- 400: Already checked in today
- 403: Outside geofence area

---

#### PUT /api/attendance/check-out

**Description**: Record employee check-out

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "att_123",
    "checkIn": "2025-12-29T09:05:00.000Z",
    "checkOut": "2025-12-29T18:30:00.000Z",
    "workHours": 9.42,
    "status": "PRESENT"
  }
}
```

---

#### GET /api/attendance/history

**Description**: Get attendance history

**Query Parameters**:

- `startDate`: Start date (YYYY-MM-DD)
- `endDate`: End date (YYYY-MM-DD)
- `userId`: Employee ID (Admin/HR can query any user)
- `status`: Filter by status

**Response**:

```json
{
  "success": true,
  "data": {
    "attendance": [
      {
        "date": "2025-12-29",
        "checkIn": "09:05:00",
        "checkOut": "18:30:00",
        "workHours": 9.42,
        "status": "PRESENT"
      }
    ],
    "summary": {
      "totalDays": 22,
      "present": 20,
      "absent": 1,
      "late": 3,
      "onLeave": 1,
      "avgWorkHours": 8.5
    }
  }
}
```

---

#### GET /api/attendance/status

**Description**: Get real-time attendance status (Admin/HR only)

**Response**:

```json
{
  "success": true,
  "data": {
    "total": 50,
    "present": 45,
    "absent": 3,
    "onLeave": 2,
    "employees": [
      {
        "id": "emp_123",
        "name": "John Doe",
        "status": "PRESENT",
        "checkIn": "09:05:00"
      }
    ]
  }
}
```

---

### Leave Management APIs

#### POST /api/leaves/request

**Description**: Submit leave request

**Request Body**:

```json
{
  "leaveType": "PAID",
  "startDate": "2025-02-01",
  "endDate": "2025-02-05",
  "reason": "Family vacation"
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "leave_123",
    "totalDays": 5,
    "status": "PENDING"
  }
}
```

**Validation**:

- Sufficient leave balance
- No overlapping requests
- Valid date range
- Minimum notice period

---

#### GET /api/leaves/requests

**Description**: Get leave requests

**Query Parameters**:

- `status`: PENDING/APPROVED/REJECTED
- `userId`: Filter by employee (Admin/HR only)
- `startDate`: Filter from date
- `endDate`: Filter to date

**Response**:

```json
{
  "success": true,
  "data": {
    "requests": [
      {
        "id": "leave_123",
        "user": {
          "name": "John Doe",
          "employeeId": "EMP001"
        },
        "leaveType": "PAID",
        "startDate": "2025-02-01",
        "endDate": "2025-02-05",
        "totalDays": 5,
        "reason": "Family vacation",
        "status": "PENDING",
        "createdAt": "2025-01-15T10:00:00.000Z"
      }
    ]
  }
}
```

---

#### PUT /api/leaves/[id]/approve

**Description**: Approve leave request (HR/Admin only)

**Request Body**:

```json
{
  "notes": "Approved. Ensure work handover."
}
```

**Response**:

```json
{
  "success": true,
  "message": "Leave approved successfully"
}
```

---

#### PUT /api/leaves/[id]/reject

**Description**: Reject leave request (HR/Admin only)

**Request Body**:

```json
{
  "reason": "Team is short-staffed during this period"
}
```

**Response**:

```json
{
  "success": true,
  "message": "Leave rejected successfully"
}
```

---

#### GET /api/leaves/balance

**Description**: Get leave balance for current user

**Response**:

```json
{
  "success": true,
  "data": {
    "year": 2025,
    "paidLeaves": {
      "allocated": 12,
      "used": 5,
      "pending": 2,
      "available": 5
    },
    "sickLeaves": {
      "allocated": 10,
      "used": 3,
      "pending": 0,
      "available": 7
    },
    "casualLeaves": {
      "allocated": 8,
      "used": 2,
      "pending": 1,
      "available": 5
    }
  }
}
```

---

### Holiday APIs

#### GET /api/holidays

**Description**: Get list of holidays

**Query Parameters**:

- `year`: Filter by year (default: current year)

**Response**:

```json
{
  "success": true,
  "data": [
    {
      "id": "holiday_123",
      "name": "New Year",
      "date": "2025-01-01",
      "description": "New Year's Day",
      "isOptional": false
    }
  ]
}
```

---

#### POST /api/holidays

**Description**: Add new holiday (Admin/HR only)

**Request Body**:

```json
{
  "name": "Independence Day",
  "date": "2025-08-15",
  "description": "National Holiday",
  "isOptional": false
}
```

---

### Settings APIs

#### GET /api/settings

**Description**: Get company settings

**Response**:

```json
{
  "success": true,
  "data": {
    "workingHoursPerDay": 8,
    "weeklyOffDays": ["Saturday", "Sunday"],
    "checkInTime": "09:00",
    "checkOutTime": "18:00",
    "lateThreshold": 15
  }
}
```

---

#### PUT /api/settings

**Description**: Update company settings (Admin only)

**Request Body**:

```json
{
  "workingHoursPerDay": 8,
  "weeklyOffDays": ["Saturday", "Sunday"],
  "checkInTime": "09:00",
  "checkOutTime": "18:00",
  "lateThreshold": 15
}
```

---

## Database Schema

### Entity Relationship Diagram

```
User (Employee)
├── Attendance (1:N)
├── LeaveRequest (1:N)
└── LeaveBalance (1:1)

Holiday (Independent)
CompanySetting (Singleton)
```

### Tables

#### users

| Column      | Type     | Constraints        |
| ----------- | -------- | ------------------ |
| id          | String   | PRIMARY KEY        |
| email       | String   | UNIQUE, NOT NULL   |
| name        | String   | NOT NULL           |
| password    | String   | NOT NULL           |
| role        | Enum     | DEFAULT 'EMPLOYEE' |
| employeeId  | String   | UNIQUE, NOT NULL   |
| department  | String   | NULLABLE           |
| designation | String   | NULLABLE           |
| joiningDate | DateTime | NOT NULL           |
| avatar      | String   | NULLABLE           |
| isActive    | Boolean  | DEFAULT true       |
| createdAt   | DateTime | DEFAULT now()      |
| updatedAt   | DateTime | AUTO UPDATE        |

#### attendances

| Column    | Type     | Constraints            |
| --------- | -------- | ---------------------- |
| id        | String   | PRIMARY KEY            |
| userId    | String   | FOREIGN KEY → users.id |
| checkIn   | DateTime | NOT NULL               |
| checkOut  | DateTime | NULLABLE               |
| status    | Enum     | NOT NULL               |
| workHours | Float    | NULLABLE               |
| notes     | String   | NULLABLE               |
| date      | DateTime | DEFAULT now()          |
| createdAt | DateTime | DEFAULT now()          |
| updatedAt | DateTime | AUTO UPDATE            |

**Indexes**: (userId, date)

#### leave_requests

| Column         | Type     | Constraints            |
| -------------- | -------- | ---------------------- |
| id             | String   | PRIMARY KEY            |
| userId         | String   | FOREIGN KEY → users.id |
| leaveType      | Enum     | NOT NULL               |
| startDate      | DateTime | NOT NULL               |
| endDate        | DateTime | NOT NULL               |
| totalDays      | Int      | NOT NULL               |
| reason         | String   | NOT NULL               |
| status         | Enum     | DEFAULT 'PENDING'      |
| approvedBy     | String   | NULLABLE               |
| approvedAt     | DateTime | NULLABLE               |
| rejectedReason | String   | NULLABLE               |
| createdAt      | DateTime | DEFAULT now()          |
| updatedAt      | DateTime | AUTO UPDATE            |

**Indexes**: (userId, status)

#### leave_balances

| Column           | Type     | Constraints            |
| ---------------- | -------- | ---------------------- |
| id               | String   | PRIMARY KEY            |
| userId           | String   | FOREIGN KEY → users.id |
| paidLeaves       | Int      | DEFAULT 12             |
| sickLeaves       | Int      | DEFAULT 10             |
| casualLeaves     | Int      | DEFAULT 8              |
| usedPaidLeaves   | Int      | DEFAULT 0              |
| usedSickLeaves   | Int      | DEFAULT 0              |
| usedCasualLeaves | Int      | DEFAULT 0              |
| year             | Int      | NOT NULL               |
| createdAt        | DateTime | DEFAULT now()          |
| updatedAt        | DateTime | AUTO UPDATE            |

**Unique Constraint**: (userId, year)

#### holidays

| Column      | Type     | Constraints   |
| ----------- | -------- | ------------- |
| id          | String   | PRIMARY KEY   |
| name        | String   | NOT NULL      |
| date        | DateTime | NOT NULL      |
| description | String   | NULLABLE      |
| isOptional  | Boolean  | DEFAULT false |
| createdAt   | DateTime | DEFAULT now() |
| updatedAt   | DateTime | AUTO UPDATE   |

**Indexes**: (date)

#### company_settings

| Column             | Type     | Constraints   |
| ------------------ | -------- | ------------- |
| id                 | String   | PRIMARY KEY   |
| workingHoursPerDay | Float    | DEFAULT 8     |
| weeklyOffDays      | String[] | NOT NULL      |
| checkInTime        | String   | NOT NULL      |
| checkOutTime       | String   | NOT NULL      |
| lateThreshold      | Int      | DEFAULT 15    |
| createdAt          | DateTime | DEFAULT now() |
| updatedAt          | DateTime | AUTO UPDATE   |

---

## Architecture

### System Architecture

```
┌─────────────┐
│   Browser   │
└──────┬──────┘
       │ HTTPS
       ▼
┌─────────────────────────────┐
│   Next.js Application       │
│  ┌─────────────────────┐   │
│  │  App Router         │   │
│  │  - Pages            │   │
│  │  - API Routes       │   │
│  │  - Server Actions   │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │  Authentication     │   │
│  │  (NextAuth.js)      │   │
│  └─────────────────────┘   │
│                             │
│  ┌─────────────────────┐   │
│  │  Prisma ORM         │   │
│  └─────────────────────┘   │
└────────────┬────────────────┘
             │
             ▼
      ┌──────────────┐
      │  PostgreSQL  │
      │   Database   │
      └──────────────┘
```

### Application Structure

```
demo-app/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── register/
│   │       └── page.tsx
│   ├── (dashboard)/
│   │   ├── layout.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── employees/
│   │   │   ├── settings/
│   │   │   └── reports/
│   │   ├── hr/
│   │   │   ├── page.tsx
│   │   │   ├── leave-requests/
│   │   │   └── attendance/
│   │   └── employee/
│   │       ├── page.tsx
│   │       ├── attendance/
│   │       └── leaves/
│   ├── api/
│   │   ├── auth/
│   │   ├── employees/
│   │   ├── attendance/
│   │   ├── leaves/
│   │   ├── holidays/
│   │   └── settings/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── ui/
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   └── ...
│   ├── dashboard/
│   ├── attendance/
│   └── leaves/
├── lib/
│   ├── prisma.ts
│   ├── auth.ts
│   ├── utils.ts
│   └── validations/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── public/
├── types/
│   └── index.ts
├── .env.local
├── next.config.ts
├── package.json
├── tsconfig.json
└── tailwind.config.ts
```

### Data Flow

#### Check-in Flow

```
1. User clicks "Check-in" →
2. Client sends POST /api/attendance/check-in →
3. Server validates (check duplicate, time, location) →
4. Database INSERT into attendances →
5. SSE broadcasts update →
6. All connected clients update UI
```

#### Leave Request Flow

```
1. Employee submits form →
2. POST /api/leaves/request →
3. Validation (balance, dates, overlaps) →
4. Database INSERT →
5. Notification to HR/Admin →
6. HR approves/rejects →
7. PUT /api/leaves/[id]/approve →
8. Update database →
9. Notification to employee
```

---

## Security

### Authentication

- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens stored in HTTP-only cookies
- Token expiration: 7 days
- Refresh token rotation
- Session invalidation on logout

### Authorization

- Role-based access control (RBAC)
- Middleware protection on API routes
- Page-level authorization
- Fine-grained permissions

### Data Protection

- Input validation with Zod
- SQL injection prevention (Prisma ORM)
- XSS protection (React auto-escaping)
- CSRF tokens for state-changing operations
- Rate limiting on sensitive endpoints

### Best Practices

- HTTPS only in production
- Security headers (CSP, HSTS, etc.)
- Regular dependency updates
- Audit logging for critical operations
- Data encryption at rest
- Regular backups

---

## Troubleshooting

### Common Issues

#### 1. Cannot Login

**Symptoms**: Invalid credentials error

**Solutions**:

- Verify email and password
- Check if account is active
- Check if too many failed attempts (wait 15 minutes)
- Reset password via email

#### 2. Check-in Not Working

**Symptoms**: Button disabled or error message

**Solutions**:

- Check if already checked in today
- Verify internet connection
- Check if within geofence (if enabled)
- Clear browser cache
- Try different browser

#### 3. Leave Request Rejected Automatically

**Symptoms**: Request rejected immediately

**Solutions**:

- Check leave balance
- Verify dates don't overlap with existing leaves
- Ensure dates are in future
- Check for minimum notice period

#### 4. Attendance History Not Loading

**Symptoms**: Blank page or spinner forever

**Solutions**:

- Check date range selection
- Verify internet connection
- Check browser console for errors
- Contact admin if database issue

#### 5. Reports Not Generating

**Symptoms**: Export button not working

**Solutions**:

- Reduce date range
- Check if data exists for selected filters
- Try different export format
- Check browser popup blocker

### Error Codes

| Code | Meaning           | Action                   |
| ---- | ----------------- | ------------------------ |
| 400  | Bad Request       | Check input data         |
| 401  | Unauthorized      | Login again              |
| 403  | Forbidden         | Insufficient permissions |
| 404  | Not Found         | Check resource exists    |
| 429  | Too Many Requests | Wait and retry           |
| 500  | Server Error      | Contact admin            |

### Support

**For Employees**:

- Contact HR department
- Email: hr@company.com
- Internal helpdesk ticket

**For HR/Admin**:

- Technical support: support@hrms.com
- Documentation: /docs
- Community forum: forum.hrms.com

---

## Appendix

### Glossary

- **Check-in**: Recording arrival time at workplace
- **Check-out**: Recording departure time from workplace
- **Leave Balance**: Number of remaining leave days
- **Geofencing**: Location-based attendance validation
- **RBAC**: Role-Based Access Control
- **SSE**: Server-Sent Events (real-time updates)

### Keyboard Shortcuts

| Shortcut   | Action             |
| ---------- | ------------------ |
| `Alt + C`  | Quick check-in/out |
| `Alt + L`  | Apply for leave    |
| `Alt + A`  | View attendance    |
| `Alt + H`  | View holidays      |
| `Ctrl + /` | Show help          |
| `Esc`      | Close modal        |

### FAQs

**Q: Can I check in from mobile?**
A: Yes, the system is fully responsive.

**Q: What happens if I forget to check out?**
A: System auto check-out at midnight. Contact HR for corrections.

**Q: Can I cancel approved leave?**
A: Contact HR/Admin to cancel approved leaves.

**Q: How is half-day calculated?**
A: Less than 4 hours = half day (configurable).

**Q: Can I see my colleagues' attendance?**
A: Employees can only see own data. HR/Admin can see all.

---

## Changelog

### Version 1.0.0 (2025-01-01)

- Initial release
- Core attendance tracking
- Leave management
- Holiday management
- Basic reports

### Upcoming Features (Roadmap)

- Mobile app
- Biometric integration
- Advanced analytics with ML
- Payroll integration
- Document management
- Performance reviews

---

**Last Updated**: 2025-12-29
**Version**: 1.0.0
**Maintained By**: Development Team
