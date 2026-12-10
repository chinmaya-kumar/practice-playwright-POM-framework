/*
 * Default users for the Playwright Practice App.
 * They are loaded into browser storage the first time any page opens,
 * and again whenever you press "Reset Data" on the User Management page.
 * You can edit this list. Press "Reset Data" afterwards to load your changes.
 */
window.DEFAULT_USERS = [
  { id: 1, username: 'admin',     fullName: 'Admin User',   email: 'admin@practice.com', mobile: '9876543210', country: 'India',     role: 'Admin',     status: 'Active',   password: 'admin123' },
  { id: 2, username: 'amit.qa',   fullName: 'Amit Sharma',  email: 'amit@practice.com',  mobile: '9123456780', country: 'India',     role: 'Tester',    status: 'Active',   password: 'Test@1234' },
  { id: 3, username: 'priya.dev', fullName: 'Priya Nair',   email: 'priya@practice.com', mobile: '9988776655', country: 'India',     role: 'Developer', status: 'Active',   password: 'Dev@12345' },
  { id: 4, username: 'john.view', fullName: 'John Smith',   email: 'john@practice.com',  mobile: '9012345678', country: 'USA',       role: 'Viewer',    status: 'Inactive', password: 'View@1234' },
  { id: 5, username: 'sara.qa',   fullName: 'Sara Khan',    email: 'sara@practice.com',  mobile: '8899001122', country: 'UK',        role: 'Tester',    status: 'Active',   password: 'Sara@1234' },
  { id: 6, username: 'rahul.dev', fullName: 'Rahul Verma',  email: 'rahul@practice.com', mobile: '7788990011', country: 'Canada',    role: 'Developer', status: 'Active',   password: 'Rahul@123' },
  { id: 7, username: 'lisa.view', fullName: 'Lisa Brown',   email: 'lisa@practice.com',  mobile: '6677889900', country: 'Australia', role: 'Viewer',    status: 'Active',   password: 'Lisa@1234' }
];
