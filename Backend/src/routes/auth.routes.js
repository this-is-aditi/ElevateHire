const {Router}=require("express");
const authController=require("../controllers/auth.controller");
const authMiddleware=require("../middlewares/auth.middleware");

const authRouter=Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 * @access Public
 */
authRouter.post("/register",authController.registerUserController);

/**
 * @route POST /api/auth/login
 * @desc login user with email and password
 * @access Public
 */
authRouter.post("/login",authController.loginUserController);

/**
 * @route POST /api/auth/logout
 * @desc logout user by blacklisting the token
 * @access Private
 */
authRouter.get("/logout/",authController.logoutUserController);

/**
 * @route POST /api/auth/get-me
 * @desc get user details
 * @access Private
 */
authRouter.get("/get-me",authMiddleware.authUser,authController.getMeController);


module.exports=authRouter;