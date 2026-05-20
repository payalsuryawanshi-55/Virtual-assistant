import express from "express";
import { 
    getCurrentUser, 
    updateAssistant, 
    getAssistants, 
    getAssistantById,
    deleteAssistant, 
    askToAssistant
} from "../controllers/user.controller.js";
import isAuth from "../middlewares/isAuth.js";
import multer from "multer";

const userRouter = express.Router();

// CHANGE THIS - Use memory storage instead of disk storage
const storage = multer.memoryStorage();  // ✅ THIS IS THE KEY FIX

const upload = multer({ 
  storage: storage,  // ✅ Use memory storage
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only images are allowed'));
    }
  }
});

userRouter.get("/current", isAuth, getCurrentUser);
userRouter.get("/assistants", isAuth, getAssistants);
userRouter.get("/assistant/:assistantId", isAuth, getAssistantById);
userRouter.delete("/assistant/:assistantId", isAuth, deleteAssistant);
userRouter.post("/upload", isAuth, upload.single("assistantImage"), updateAssistant);
userRouter.post("/asktoassistant", isAuth, askToAssistant);

export default userRouter;