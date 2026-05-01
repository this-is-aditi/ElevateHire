const pdfParse = require("pdf-parse");
const  generateInterviewReport  = require("../services/ai.service");
const InterviewReportModel = require("../models/interviewReport.model");

async function generateInterviewReportController(req, res) {
    const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
    const { selfDescription, jobDescription } = req.body

    const interViewReportByAi = await generateInterviewReport({
        resume: resumeContent.text,
        selfDescription,
        jobDescription
    })

    const interviewReport = await InterviewReportModel.create({
        user: req.user.id,
        resume: resumeContent.text,
        selfDescription,
        jobDescription,
        ...interViewReportByAi
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })

}

async function getInterviewReportByIdController(req, res) {
    const interviewId = req.params.interviewId;
    const interviewReport = await InterviewReportModel.findOne({ _id: interviewId, user: req.user._id });

    if (!interviewReport) {
        return res.status(404).json({ message: "Interview report not found" });
    }

    res.status(200).json({
        message: "Interview report fetched successfully",
        interviewReport,
    });
}
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await InterviewReportModel.find({ user: req.user._id }).sort({ createdAt: -1 }).select("-resumeText -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan");
    res.status(200).json({
        message: "Interview reports fetched successfully",
        interviewReports
    });
}

module.exports = {
    generateInterviewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController
};

    

