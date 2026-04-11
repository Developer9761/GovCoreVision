import { Router, type IRouter } from "express";
import healthRouter from "./health";
import violationsRouter from "./violations";
import challansRouter from "./challans";
import messagesRouter from "./messages";
import dashboardRouter from "./dashboard";
import processVideoRouter from "./process-video";

const router: IRouter = Router();

router.use(healthRouter);
router.use(violationsRouter);
router.use(challansRouter);
router.use(messagesRouter);
router.use(dashboardRouter);
router.use(processVideoRouter);

export default router;
