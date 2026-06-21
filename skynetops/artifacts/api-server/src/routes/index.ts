import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import servicesRouter from "./services";
import incidentsRouter from "./incidents";
import alertsRouter from "./alerts";
import logsRouter from "./logs";
import kubernetesRouter from "./kubernetes";
import deploymentsRouter from "./deployments";
import forecastingRouter from "./forecasting";
import executiveRouter from "./executive";
import servicenowRouter from "./servicenow";
import copilotRouter from "./copilot";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/dashboard", dashboardRouter);
router.use("/services", servicesRouter);
router.use("/incidents", incidentsRouter);
router.use("/alerts", alertsRouter);
router.use("/logs", logsRouter);
router.use("/kubernetes", kubernetesRouter);
router.use("/deployments", deploymentsRouter);
router.use("/forecasting", forecastingRouter);
router.use("/executive", executiveRouter);
router.use("/servicenow", servicenowRouter);
router.use("/copilot", copilotRouter);

export default router;
