import { SignupDto } from './src/DTOs/incoming/signup.dto';
import { ArrivalLogDto } from './src/DTOs/incoming/arrivalLog.dto';
import { DepartureLogDto } from './src/DTOs/incoming/departureLog.dto';
import { UserInfoDto } from './src/DTOs/incoming/userInfo.dto';
import { UpdateTravelLogDto } from './src/DTOs/incoming/updateTravelLog.dto';
import { CalendarDto } from './src/DTOs/incoming/calendar.dto';
import { InsightsPaceDto } from './src/DTOs/incoming/insightsPace.dto';
import { InsightsStatsDto } from './src/DTOs/incoming/insightsStats.dto';
import { InsightsYearlyDto } from './src/DTOs/incoming/insightsYearly.dto';

const API_ROOT = "https://stage-trackerbackend.onrender.com";
// "";
let token: string | null = null;

/**
 * Error thrown when the server responds with a non-2xx status. Mirrors the
 * shape consumers already expect (`error.status` and `error.response.body`).
 */
type ApiError = Error & {
    status?: number;
    response?: { status: number; body: any };
};

const buildHeaders = (hasBody: boolean, multipart: boolean): Record<string, string> => {
    const headers: Record<string, string> = {};
    if (token) {
        headers['authorization'] = `Bearer ${token}`;
    }
    // For multipart requests, let fetch set the Content-Type (with boundary).
    if (hasBody && !multipart) {
        headers['Content-Type'] = 'application/json';
    }
    return headers;
};

const parseResponseBody = async (res: Response): Promise<any> => {
    const text = await res.text();
    if (!text) {
        return undefined;
    }
    try {
        return JSON.parse(text);
    } catch {
        return text;
    }
};

const toQueryString = (queryobject: Record<string, any> | undefined): string => {
    if (!queryobject) {
        return '';
    }
    const params = new URLSearchParams();
    Object.entries(queryobject).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
            params.append(key, String(value));
        }
    });
    const query = params.toString();
    return query ? `?${query}` : '';
};

const request = async (
    method: string,
    url: string,
    body?: any,
    options?: { multipart?: boolean },
): Promise<any> => {
    const multipart = options?.multipart ?? false;
    const hasBody = body !== undefined;
    const init: RequestInit = {
        method,
        headers: buildHeaders(hasBody, multipart),
    };
    if (hasBody) {
        init.body = multipart ? body : JSON.stringify(body);
    }

    // A rejection here (thrown by fetch) means a genuine network failure with
    // no response — consumers detect this via the absence of `error.response`.
    const res = await fetch(`${API_ROOT}${url}`, init);

    const responseBody = await parseResponseBody(res);
    if (!res.ok) {
        const error: ApiError = new Error(`Request failed with status ${res.status}`);
        error.status = res.status;
        error.response = { status: res.status, body: responseBody };
        throw error;
    }
    return responseBody;
};

const requests = {
    del: (url: string) => request('DELETE', url),
    get: (url: string) => request('GET', url),
    getWithQueries: (url: string, queryobject: any) =>
        request('GET', `${url}${toQueryString(queryobject)}`),
    post: (url: string, body: any) => request('POST', url, body),
    put: (url: string, body: any) => request('PUT', url, body),
    putWithAttachment: (url: string, body: any) =>
        request('PUT', url, body, { multipart: true }),
};

const Authentication = {
    current: () => requests.get("/authentication"),
    login: (email: string, password: string) =>
        requests.post("/authentication/local/login", { email, password }),
    register: (signup: SignupDto) =>
        requests.post("/authentication/local/signup", signup),
};

const TravelLog = {
    getEligibleDays: () => requests.get("/travel-log/dashboard/eligible-days"),
    getCalendar: (year: number): Promise<CalendarDto> =>
        requests.getWithQueries("/travel-log/calendar", { year }),
    getTravelLogs: () => requests.get("/travel-log"),
    getTravelLog: (travelLogId: string) => requests.get(`/travel-log/${travelLogId}`),
    postArrivalLog: (arrivalLog: ArrivalLogDto) => requests.post("/travel-log/arrival", arrivalLog),
    postDepartureLog: (departureLog: DepartureLogDto) => requests.post("/travel-log/departure", departureLog),
    deleteTravelLog: (travelLogId: string) => requests.del(`/travel-log/${travelLogId}`),
    updateTravelLog: (travelLogId: string, updateTravelLog: UpdateTravelLogDto) => requests.put(`/travel-log/${travelLogId}`, updateTravelLog),
    emailCSVBackup: () => requests.get(`/travel-log/data/emailbackupcsv`)
};

const User = {
    getCurrentUserInfo: () => requests.get("/user"),
    updateUserInfo: (userInfo: UserInfoDto) => requests.put("/user", userInfo),
    deleteUserAccount: () => requests.del('/user')
};

const Insights = {
    getPace: (): Promise<InsightsPaceDto> => requests.get("/insights/pace"),
    getStats: (): Promise<InsightsStatsDto> => requests.get("/insights/stats"),
    getYearly: (): Promise<InsightsYearlyDto[]> => requests.get("/insights/yearly"),
};

var _export_agent = {
    Authentication,
    TravelLog,
    User,
    Insights,
    setToken: (_token: string) => { token = _token; },
    removeToken: () => {
        token = null;
    }
};

export default _export_agent;
