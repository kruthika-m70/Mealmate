// Profile Input Validator
// Validates profile fields for Day 2 specifications.
// Returns { isValid: boolean, message: string }

const allowedDietary = ['Vegetarian', 'Non-Vegetarian', 'Vegan', 'Eggetarian'];
const allowedHealthGoals = ['Weight Management', 'Balanced Nutrition', 'Fitness'];
const allowedFitnessGoals = ['Weight Loss', 'Weight Gain', 'Maintain Weight'];
const allowedActivityLevels = ['Sedentary', 'Lightly Active', 'Moderately Active', 'Very Active', 'Extra Active'];
const allowedGenders = ['Male', 'Female', 'Prefer not to say'];
const allowedPlannerTypes = ['normal', 'diet'];
const allowedTimelines = ['Gradual', 'No specific timeline'];

const validateProfileInput = (data, isCreate = false) => {
  // 1. Age: Required positive integer between 1 and 120
  if (isCreate && (data.age === undefined || data.age === null || data.age === '')) {
    return { isValid: false, message: 'Age is required. Please provide a valid age between 1 and 120.' };
  }
  if (data.age !== undefined && data.age !== null && data.age !== '') {
    const ageNum = Number(data.age);
    if (!Number.isInteger(ageNum) || ageNum <= 0 || ageNum > 120) {
      return { isValid: false, message: 'Age must be a positive integer between 1 and 120.' };
    }
  }

  // 2. Gender: Optional, but if provided must match allowed options
  if (data.gender && !allowedGenders.includes(data.gender)) {
    return { isValid: false, message: `Gender must be one of: ${allowedGenders.join(', ')}` };
  }

  // 3. Height (cm): Optional, but if provided must be positive between 50 and 300 cm
  if (data.height_cm !== undefined && data.height_cm !== null && data.height_cm !== '') {
    const h = Number(data.height_cm);
    if (isNaN(h) || h < 50 || h > 300) {
      return { isValid: false, message: 'Height must be a valid positive number between 50 cm and 300 cm.' };
    }
  }

  // 4. Current Weight (kg): Optional, but if provided must be between 10 and 700 kg
  const currentWeightVal = data.current_weight_kg !== undefined ? data.current_weight_kg : data.weight_kg;
  if (currentWeightVal !== undefined && currentWeightVal !== null && currentWeightVal !== '') {
    const w = Number(currentWeightVal);
    if (isNaN(w) || w < 10 || w > 700) {
      return { isValid: false, message: 'Current weight must be a valid positive number between 10 kg and 700 kg.' };
    }
  }

  // 5. Target Weight (kg): Optional, but if provided must be between 10 and 700 kg
  if (data.target_weight_kg !== undefined && data.target_weight_kg !== null && data.target_weight_kg !== '') {
    const tw = Number(data.target_weight_kg);
    if (isNaN(tw) || tw < 10 || tw > 700) {
      return { isValid: false, message: 'Target weight must be a valid positive number between 10 kg and 700 kg.' };
    }

    // Weight difference validation if both current weight and target weight are present
    if (currentWeightVal !== undefined && currentWeightVal !== null && currentWeightVal !== '') {
      const cw = Number(currentWeightVal);
      if (data.fitness_goal === 'Weight Loss' && tw >= cw) {
        return { isValid: false, message: 'For Weight Loss, target weight should be less than your current weight.' };
      }
      if (data.fitness_goal === 'Weight Gain' && tw <= cw) {
        return { isValid: false, message: 'For Weight Gain, target weight should be greater than your current weight.' };
      }
    }
  }

  // 6. Fitness Goal (Weight Loss / Gain / Maintain)
  if (data.fitness_goal && !allowedFitnessGoals.includes(data.fitness_goal)) {
    return { isValid: false, message: `Fitness goal must be one of: ${allowedFitnessGoals.join(', ')}` };
  }

  // 7. Goal Timeline
  if (data.goal_timeline && !allowedTimelines.includes(data.goal_timeline)) {
    return { isValid: false, message: `Goal timeline must be one of: ${allowedTimelines.join(', ')}` };
  }

  // 8. Planner Type (normal / diet)
  if (data.planner_type && !allowedPlannerTypes.includes(data.planner_type)) {
    return { isValid: false, message: `Planner type must be one of: ${allowedPlannerTypes.join(', ')}` };
  }

  // 9. Dietary Preference
  const dietPref = data.dietary_preference || data.diet_preference;
  if (dietPref && !allowedDietary.includes(dietPref)) {
    return { isValid: false, message: `Dietary preference must be one of: ${allowedDietary.join(', ')}` };
  }

  // 10. Health Goal
  if (data.health_goal && !allowedHealthGoals.includes(data.health_goal)) {
    return { isValid: false, message: `Health goal must be one of: ${allowedHealthGoals.join(', ')}` };
  }

  // 11. Activity Level
  if (data.activity_level && !allowedActivityLevels.includes(data.activity_level)) {
    return { isValid: false, message: `Activity level must be one of: ${allowedActivityLevels.join(', ')}` };
  }

  return { isValid: true };
};

module.exports = {
  validateProfileInput,
  allowedDietary,
  allowedHealthGoals,
  allowedFitnessGoals,
  allowedActivityLevels,
  allowedGenders,
  allowedPlannerTypes,
  allowedTimelines,
};
