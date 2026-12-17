export interface NewEmployee {
    employeeType: string;
    employeeID: string;
    FirstName: string;
    LastName: string;
    Gender: string;
    EmploymentStatus: string;
    EnterpriseCategory: string;
    Location: string
}

export interface UpdateEmployee {
    employeeID: string;
    FirstName: string;
    LastName: string;
    Gender: string;
    EmploymentStatus: string;
}