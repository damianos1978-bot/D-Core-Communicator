import { Router, type IRouter } from "express";
import healthRouter from "./health";
import leadsRouter from "./leads";
import conversationsRouter from "./conversations";
import appointmentsRouter from "./appointments";
import quotesRouter from "./quotes";
import tasksRouter from "./tasks";
import analyticsRouter from "./analytics";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(leadsRouter);
router.use(conversationsRouter);
router.use(appointmentsRouter);
router.use(quotesRouter);
router.use(tasksRouter);
router.use(analyticsRouter);
router.use(settingsRouter);

export default router;
