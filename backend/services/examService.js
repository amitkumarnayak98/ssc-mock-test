const { db } = require('../config/firebase');

const getMetadata = async () => {
  const snapshot = await db.ref('exam_metadata').once('value');
  return snapshot.val() || { reasoning: 0, english: 0, maths: 0, general_studies: 0 };
};

const updateMetadata = async (data) => {
  await db.ref('exam_metadata').set(data);
};

const saveExamSet = async (subject, version, data) => {
  await db.ref(`${subject}${version}`).set(data);
};

const getFullExamSet = async (setId) => {
  const [reasoning, english, maths, gs] = await Promise.all([
    db.ref(`reasoning${setId}`).once('value'),
    db.ref(`english${setId}`).once('value'),
    db.ref(`maths${setId}`).once('value'),
    db.ref(`general_studies${setId}`).once('value')
  ]);
  
  return {
    reasoning: reasoning.val(),
    english: english.val(),
    maths: maths.val(),
    gs: gs.val()
  };
};

module.exports = { getMetadata, updateMetadata, saveExamSet, getFullExamSet };