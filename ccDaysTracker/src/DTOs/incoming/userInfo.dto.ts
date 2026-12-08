export interface UserInfoDto {
    fullName: string;
    email: string;
    IsPermanentResident: boolean;
    /** ISO date (YYYY-MM-DD) the user was granted PR, or null if pre-PR. */
    PrGrantedOn?: string | null;
}