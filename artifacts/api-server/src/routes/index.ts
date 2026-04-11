import { Router, type IRouter } from "express";
import healthRouter from "./health";
import jobsRouter from "./jobs";
import violationsRouter from "./violations";
import challansRouter from "./challans";
import messagesRouter from "./messages";
import dashboardRouter from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use(jobsRouter);
router.use(violationsRouter);
router.use(challansRouter);
router.use(messagesRouter);
router.use(dashboardRouter);

export default router;
