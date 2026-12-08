import { Router } from "express";
import { authRoutes } from "../modules/auth/auth.route.js";
import { userRoutes } from "../modules/user/user.route.js";
import { departmentRoutes } from "../modules/department/department.route.js";
import { clubRoutes } from "../modules/club/club.route.js";
import { venueRoutes } from "../modules/venue/venue.route.js";
import { eventRoutes } from "../modules/event/event.route.js";
import { workshopRoutes } from "../modules/workshop/workshop.route.js";
import { registrationRoutes } from "../modules/registration/registration.route.js";
import { certificateRoutes } from "../modules/certificate/certificate.route.js";
import { sponsorRoutes } from "../modules/sponsor/sponsor.route.js";
import { eventSponsorRoutes } from "../modules/eventSponsor/eventSponsor.route.js";
import { feedbackRoutes } from "../modules/feedback/feedback.route.js";
import { rankingRoutes } from "../modules/ranking/ranking.route.js";
import { auditLogRoutes } from "../modules/auditLog/auditLog.route.js";
import { notificationRoutes } from "../modules/notification/notification.route.js";
import { dashboardRoutes } from "../modules/dashboard/dashboard.route.js";

const router = Router();

const moduleRoutes = [
  { path: "/auth", route: authRoutes },
  { path: "/users", route: userRoutes },
  { path: "/departments", route: departmentRoutes },
  { path: "/clubs", route: clubRoutes },
  { path: "/venues", route: venueRoutes },
  { path: "/events", route: eventRoutes },
  { path: "/workshops", route: workshopRoutes },
  { path: "/registrations", route: registrationRoutes },
  { path: "/certificates", route: certificateRoutes },
  { path: "/sponsors", route: sponsorRoutes },
  { path: "/event-sponsors", route: eventSponsorRoutes },
  { path: "/feedbacks", route: feedbackRoutes },
  { path: "/rankings", route: rankingRoutes },
  { path: "/audit-logs", route: auditLogRoutes },
  { path: "/notifications", route: notificationRoutes },
  { path: "/dashboard", route: dashboardRoutes },
];

moduleRoutes.forEach(({ path, route }) => router.use(path, route));

export default router;
