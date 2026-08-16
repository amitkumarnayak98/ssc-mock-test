const examService = require('../services/examService');

const fetchMetadata = async (req, res) => {
  try {
    const data = await examService.getMetadata();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateMetadata = async (req, res) => {
  try {
    await examService.updateMetadata(req.body);
    res.json({ status: 'success' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const saveExam = async (req, res) => {
  try {
    const { subject, version } = req.params;
    await examService.saveExamSet(subject, version, req.body);
    res.json({ status: 'success' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const fetchExamSet = async (req, res) => {
  try {
    const { setId } = req.params;
    const data = await examService.getFullExamSet(setId);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { fetchMetadata, updateMetadata, saveExam, fetchExamSet };