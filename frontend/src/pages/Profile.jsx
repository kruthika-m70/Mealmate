/**
 * Profile.jsx – Day 2 User Profile & Personalization Module
 * MealMate – Personalized Meal Planner & Health Management System
 */
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingIndicator from '../components/LoadingIndicator';
import { createProfile, getProfile, updateProfile } from '../services/profileService';
import '../styles/profile.css';

/* ── CONSTANTS & OPTIONS ────────────────────────────────────────── */

const DIETARY_OPTIONS = [
  { value: 'Vegetarian', emoji: '🥦', title: 'Vegetarian', desc: 'Plant foods, dairy, and honey. No meat, poultry, or seafood.' },
  { value: 'Non-Vegetarian', emoji: '🍗', title: 'Non-Vegetarian', desc: 'Wholesome diet including poultry, meat, fish, and eggs.' },
  { value: 'Vegan', emoji: '🌱', title: 'Vegan', desc: '100% plant-powered nutrition. Excludes all animal-derived foods.' },
  { value: 'Eggetarian', emoji: '🥚', title: 'Eggetarian', desc: 'Vegetarian diet enriched with poultry eggs for protein.' },
];

const STANDARD_ALLERGIES = [
  'Peanuts',
  'Milk',
  'Eggs',
  'Soy',
  'Wheat',
  'Tree Nuts',
  'Shellfish',
  'Fish',
];

const STANDARD_RESTRICTIONS = [
  'Excess Sugar',
  'Fried Foods',
  'Dairy Products',
  'Gluten',
  'Gluten-Free',
  'Lactose-Free',
  'Low Sodium',
  'No Added Sugar',
  'Processed Foods',
  'Alcohol',
];

const STANDARD_CUISINES = [
  'South Indian',
  'North Indian',
  'Continental',
  'Chinese',
  'Mediterranean',
];

const HEALTH_GOAL_OPTIONS = [
  { value: 'Weight Management', emoji: '⚖️', desc: 'Achieve and sustain a healthy, stable weight through consistent balance.' },
  { value: 'Balanced Nutrition', emoji: '🥗', desc: 'Nourish your body with wholesome micronutrients, vitamins, and energy.' },
  { value: 'Fitness', emoji: '💪', desc: 'Fuel athletic endurance, muscle strength, and active physical recovery.' },
];

const FITNESS_GOAL_OPTIONS = [
  { value: 'Weight Loss', emoji: '📉', desc: 'Gradually reduce body weight via portion awareness and nutrient-dense choices.' },
  { value: 'Weight Gain', emoji: '📈', desc: 'Build lean mass and healthy weight with wholesome calorie and protein density.' },
  { value: 'Maintain Weight', emoji: '⚖️', desc: 'Keep your current healthy weight steady through balanced daily caloric intake.' },
];

const ACTIVITY_LEVEL_OPTIONS = [
  { value: 'Sedentary', emoji: '🛋️', desc: 'Little or no routine exercise; typical desk work.' },
  { value: 'Lightly Active', emoji: '🚶', desc: 'Light exercise, recreational walking 1–3 days/week.' },
  { value: 'Moderately Active', emoji: '🏃', desc: 'Moderate exercise or sports 3–5 days/week.' },
  { value: 'Very Active', emoji: '🏋️', desc: 'Demanding exercise, weight training 6–7 days/week.' },
  { value: 'Extra Active', emoji: '⚡', desc: 'Very intense training, competitive athletic regimen or heavy physical job.' },
];

// Quick Select Options for Meal Preferences
const QUICK_BREAKFAST_OPTIONS = [
  'Idli & Sambar',
  'Dosa',
  'Oats Porridge',
  'Poha / Upma',
  'Boiled Eggs',
  'Fruit Smoothie',
  'Paratha',
  'Toast & Eggs',
];

const QUICK_LUNCH_OPTIONS = [
  'Rice & Dal',
  'Roti & Sabzi',
  'Mixed Veg Salad',
  'Grilled Chicken Salad',
  'Curd Rice',
  'Khichdi',
  'Sambar Rice',
];

const QUICK_DINNER_OPTIONS = [
  'Chapati & Sabzi',
  'Vegetable Soup',
  'Ragi Ball / Millet',
  'Light Salad',
  'Roti & Dal',
  'Paneer / Tofu Sabzi',
];

const QUICK_SNACKS_OPTIONS = [
  'Fresh Fruits',
  'Mixed Nuts & Almonds',
  'Sprouts Salad',
  'Roasted Makhana',
  'Boiled Chana',
  'Green Tea',
];

/* ── HELPER FUNCTIONS ───────────────────────────────────────────── */

const safeParseJson = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  try {
    const parsed = JSON.parse(val);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const calculateBMI = (heightCm, weightKg) => {
  const h = parseFloat(heightCm);
  const w = parseFloat(weightKg);
  if (!h || !w || h <= 0 || w <= 0) return null;
  const bmi = w / ((h / 100) ** 2);
  return bmi.toFixed(1);
};

const getBMICategory = (bmi) => {
  const val = parseFloat(bmi);
  if (val < 18.5) return { label: 'Underweight', cls: 'bmi-underweight' };
  if (val < 25.0) return { label: 'Normal weight', cls: 'bmi-normal' };
  if (val < 30.0) return { label: 'Overweight', cls: 'bmi-overweight' };
  return { label: 'Obese', cls: 'bmi-obese' };
};

/* ── COMPONENT ──────────────────────────────────────────────────── */

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [existingProfileId, setExistingProfileId] = useState(null);

  // Form State
  const [form, setForm] = useState({
    age: '',
    gender: '',
    height_cm: '',
    current_weight_kg: '',
    target_weight_kg: '',
    fitness_goal: 'Maintain Weight',
    goal_timeline: 'Gradual',
    planner_type: 'normal',
    dietary_preference: 'Vegetarian',
    food_allergies: [],
    no_allergies: false,
    food_restrictions: [],
    no_restrictions: false,
    health_goal: 'Balanced Nutrition',
    activity_level: 'Lightly Active',
    preferred_cuisines: [],
    food_dislikes: '',
    preferred_snacks: '',
    preferred_breakfast: '',
    preferred_lunch: '',
    preferred_dinner: '',
  });

  // Custom added items state
  const [customAllergies, setCustomAllergies] = useState([]);
  const [newAllergyInput, setNewAllergyInput] = useState('');

  const [customRestrictions, setCustomRestrictions] = useState([]);
  const [newRestrictionInput, setNewRestrictionInput] = useState('');

  const [customCuisines, setCustomCuisines] = useState([]);
  const [newCuisineInput, setNewCuisineInput] = useState('');

  // Client Validation State
  const [fieldErrors, setFieldErrors] = useState({});

  /* Redirect unauthenticated visitors */
  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  /* Load existing profile */
  useEffect(() => {
    const loadProfileData = async () => {
      setLoading(true);
      try {
        const resp = await getProfile();
        if (resp.success && resp.data) {
          const d = resp.data;
          setExistingProfileId(d.profile_id || d.id);

          const loadedAllergies = safeParseJson(d.food_allergies);
          const loadedRestrictions = safeParseJson(d.food_restrictions);
          const loadedCuisines = safeParseJson(d.preferred_cuisines);

          // Separate standard vs custom allergies
          const customAllergyList = [];
          const activeAllergies = [];
          loadedAllergies.forEach((rawItem) => {
            const clean = rawItem.startsWith('Other: ') ? rawItem.replace('Other: ', '').trim() : rawItem.trim();
            if (clean) {
              activeAllergies.push(clean);
              if (!STANDARD_ALLERGIES.includes(clean)) {
                customAllergyList.push(clean);
              }
            }
          });

          // Separate standard vs custom restrictions
          const customRestrList = [];
          const activeRestrictions = [];
          loadedRestrictions.forEach((rawItem) => {
            const clean = rawItem.startsWith('Other: ') ? rawItem.replace('Other: ', '').trim() : rawItem.trim();
            if (clean) {
              activeRestrictions.push(clean);
              if (!STANDARD_RESTRICTIONS.includes(clean)) {
                customRestrList.push(clean);
              }
            }
          });

          // Separate standard vs custom cuisines
          const customCuisineList = [];
          const activeCuisines = [];
          loadedCuisines.forEach((rawItem) => {
            const clean = rawItem.startsWith('Other: ') ? rawItem.replace('Other: ', '').trim() : rawItem.trim();
            if (clean) {
              activeCuisines.push(clean);
              if (!STANDARD_CUISINES.includes(clean)) {
                customCuisineList.push(clean);
              }
            }
          });

          setCustomAllergies(customAllergyList);
          setCustomRestrictions(customRestrList);
          setCustomCuisines(customCuisineList);

          const currentWeight = d.current_weight_kg !== undefined ? d.current_weight_kg : d.weight_kg;

          setForm({
            age: d.age ? String(d.age) : '',
            gender: d.gender || '',
            height_cm: d.height_cm ? String(d.height_cm) : '',
            current_weight_kg: currentWeight ? String(currentWeight) : '',
            target_weight_kg: d.target_weight_kg ? String(d.target_weight_kg) : '',
            fitness_goal: d.fitness_goal || 'Maintain Weight',
            goal_timeline: d.goal_timeline || 'Gradual',
            planner_type: d.planner_type || 'normal',
            dietary_preference: d.dietary_preference || 'Vegetarian',
            food_allergies: activeAllergies,
            no_allergies: activeAllergies.length === 0 && d.food_allergies !== null,
            food_restrictions: activeRestrictions,
            no_restrictions: activeRestrictions.length === 0 && d.food_restrictions !== null,
            health_goal: d.health_goal || 'Balanced Nutrition',
            activity_level: d.activity_level || 'Lightly Active',
            preferred_cuisines: activeCuisines,
            food_dislikes: d.food_dislikes || '',
            preferred_snacks: d.preferred_snacks || '',
            preferred_breakfast: d.preferred_breakfast || '',
            preferred_lunch: d.preferred_lunch || '',
            preferred_dinner: d.preferred_dinner || '',
          });
        }
      } catch (e) {
        if (!e.response || e.response.status !== 404) {
          setErrorMsg('Failed to fetch existing profile data. Please refresh.');
        }
      } finally {
        setLoading(false);
      }
    };

    loadProfileData();
  }, []);

  /* ── Calculations ── */
  const bmi = useMemo(() => {
    return calculateBMI(form.height_cm, form.current_weight_kg);
  }, [form.height_cm, form.current_weight_kg]);

  const weightDifference = useMemo(() => {
    const cur = parseFloat(form.current_weight_kg);
    const tar = parseFloat(form.target_weight_kg);
    if (!cur || !tar || isNaN(cur) || isNaN(tar)) return null;
    return Math.abs(cur - tar).toFixed(1);
  }, [form.current_weight_kg, form.target_weight_kg]);

  // Profile completion %
  const completionPercentage = useMemo(() => {
    const trackedFields = [
      Boolean(form.age && Number(form.age) > 0),
      Boolean(form.gender),
      Boolean(form.height_cm && Number(form.height_cm) > 0),
      Boolean(form.current_weight_kg && Number(form.current_weight_kg) > 0),
      Boolean(form.dietary_preference),
      Boolean(form.planner_type),
      Boolean(form.fitness_goal),
      Boolean(form.health_goal),
      Boolean(form.activity_level),
      Boolean(form.no_allergies || form.food_allergies.length > 0),
    ];
    const completedCount = trackedFields.filter(Boolean).length;
    return Math.round((completedCount / trackedFields.length) * 100);
  }, [form]);

  /* ── State Handlers ── */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };

      // Maintain weight automatically synchronizes target weight with current weight
      if (name === 'current_weight_kg' && prev.fitness_goal === 'Maintain Weight') {
        next.target_weight_kg = value;
      }
      return next;
    });

    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleFitnessGoalChange = (newGoal) => {
    setForm((prev) => {
      const next = { ...prev, fitness_goal: newGoal };
      if (newGoal === 'Maintain Weight') {
        next.target_weight_kg = prev.current_weight_kg;
      }
      return next;
    });
  };

  /* ── Food Allergies Handlers ── */
  const handleAllergyToggle = (allergy) => {
    setForm((prev) => {
      const list = prev.food_allergies || [];
      const isSelected = list.includes(allergy);
      const nextList = isSelected ? list.filter((item) => item !== allergy) : [...list, allergy];

      return {
        ...prev,
        food_allergies: nextList,
        no_allergies: false, // Deselect "No Known Allergies"
      };
    });
  };

  const handleAddCustomAllergy = (e) => {
    if (e) e.preventDefault();
    const val = newAllergyInput.trim();
    if (!val) return;

    setForm((prev) => {
      const current = prev.food_allergies || [];
      const updated = current.includes(val) ? current : [...current, val];
      return {
        ...prev,
        food_allergies: updated,
        no_allergies: false,
      };
    });

    setCustomAllergies((prev) => (prev.includes(val) ? prev : [...prev, val]));
    setNewAllergyInput('');
  };

  const handleRemoveCustomAllergy = (allergyToRemove) => {
    setForm((prev) => ({
      ...prev,
      food_allergies: (prev.food_allergies || []).filter((a) => a !== allergyToRemove),
    }));
    setCustomAllergies((prev) => prev.filter((a) => a !== allergyToRemove));
  };

  const handleNoAllergiesToggle = () => {
    setForm((prev) => ({
      ...prev,
      no_allergies: !prev.no_allergies,
      food_allergies: [],
    }));
  };

  /* ── Food Restrictions Handlers ── */
  const handleRestrictionToggle = (restr) => {
    setForm((prev) => {
      const list = prev.food_restrictions || [];
      const isSelected = list.includes(restr);
      const nextList = isSelected ? list.filter((item) => item !== restr) : [...list, restr];

      return {
        ...prev,
        food_restrictions: nextList,
        no_restrictions: false, // Deselect "No Restrictions"
      };
    });
  };

  const handleAddCustomRestriction = (e) => {
    if (e) e.preventDefault();
    const val = newRestrictionInput.trim();
    if (!val) return;

    setForm((prev) => {
      const current = prev.food_restrictions || [];
      const updated = current.includes(val) ? current : [...current, val];
      return {
        ...prev,
        food_restrictions: updated,
        no_restrictions: false,
      };
    });

    setCustomRestrictions((prev) => (prev.includes(val) ? prev : [...prev, val]));
    setNewRestrictionInput('');
  };

  const handleRemoveCustomRestriction = (restrToRemove) => {
    setForm((prev) => ({
      ...prev,
      food_restrictions: (prev.food_restrictions || []).filter((r) => r !== restrToRemove),
    }));
    setCustomRestrictions((prev) => prev.filter((r) => r !== restrToRemove));
  };

  const handleNoRestrictionsToggle = () => {
    setForm((prev) => ({
      ...prev,
      no_restrictions: !prev.no_restrictions,
      food_restrictions: [],
    }));
  };

  /* ── Cuisines Handlers ── */
  const handleCuisineToggle = (cuisine) => {
    setForm((prev) => {
      const list = prev.preferred_cuisines || [];
      const isSelected = list.includes(cuisine);
      const nextList = isSelected ? list.filter((c) => c !== cuisine) : [...list, cuisine];
      return {
        ...prev,
        preferred_cuisines: nextList,
      };
    });
  };

  const handleAddCustomCuisine = (e) => {
    if (e) e.preventDefault();
    const val = newCuisineInput.trim();
    if (!val) return;

    setForm((prev) => {
      const current = prev.preferred_cuisines || [];
      const updated = current.includes(val) ? current : [...current, val];
      return {
        ...prev,
        preferred_cuisines: updated,
      };
    });

    setCustomCuisines((prev) => (prev.includes(val) ? prev : [...prev, val]));
    setNewCuisineInput('');
  };

  const handleRemoveCustomCuisine = (cuisineToRemove) => {
    setForm((prev) => ({
      ...prev,
      preferred_cuisines: (prev.preferred_cuisines || []).filter((c) => c !== cuisineToRemove),
    }));
    setCustomCuisines((prev) => prev.filter((c) => c !== cuisineToRemove));
  };

  /* ── Meal Item Quick Selection Toggle (Comma-separated helper) ── */
  const toggleMealItem = (field, item) => {
    setForm((prev) => {
      const currentVal = prev[field] || '';
      const items = currentVal
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const exists = items.some((i) => i.toLowerCase() === item.toLowerCase());
      let nextItems;
      if (exists) {
        nextItems = items.filter((i) => i.toLowerCase() !== item.toLowerCase());
      } else {
        nextItems = [...items, item];
      }
      return {
        ...prev,
        [field]: nextItems.join(', '),
      };
    });
  };

  const isMealItemSelected = (field, item) => {
    const currentVal = form[field] || '';
    const items = currentVal.split(',').map((s) => s.trim().toLowerCase());
    return items.includes(item.toLowerCase());
  };

  /* ── Form Validation & Submission ── */
  const validateForm = () => {
    const errors = {};

    // Age is required (positive int 1–120)
    if (!form.age || String(form.age).trim() === '') {
      errors.age = 'Age is required to personalize meal nutrition.';
    } else {
      const a = Number(form.age);
      if (!Number.isInteger(a) || a < 1 || a > 120) {
        errors.age = 'Please enter a valid age between 1 and 120 years.';
      }
    }

    // Height validation (50–300 cm)
    if (form.height_cm) {
      const h = Number(form.height_cm);
      if (isNaN(h) || h < 50 || h > 300) {
        errors.height_cm = 'Please enter a realistic height between 50 cm and 300 cm.';
      }
    }

    // Current Weight validation (10–700 kg)
    if (form.current_weight_kg) {
      const w = Number(form.current_weight_kg);
      if (isNaN(w) || w < 10 || w > 700) {
        errors.current_weight_kg = 'Please enter a realistic current weight between 10 kg and 700 kg.';
      }
    }

    // Target Weight validation
    if (form.target_weight_kg) {
      const tw = Number(form.target_weight_kg);
      const cw = Number(form.current_weight_kg);
      if (isNaN(tw) || tw < 10 || tw > 700) {
        errors.target_weight_kg = 'Please enter a realistic target weight between 10 kg and 700 kg.';
      } else if (cw && !isNaN(cw)) {
        if (form.fitness_goal === 'Weight Loss' && tw >= cw) {
          errors.target_weight_kg = 'For Weight Loss, target weight must be lower than your current weight.';
        }
        if (form.fitness_goal === 'Weight Gain' && tw <= cw) {
          errors.target_weight_kg = 'For Weight Gain, target weight must be higher than your current weight.';
        }
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validateForm()) {
      setErrorMsg('Please correct the validation errors highlighted below.');
      window.scrollTo({ top: 150, behavior: 'smooth' });
      return;
    }

    setSaving(true);

    // Package allergies
    let finalAllergies = [];
    if (!form.no_allergies) {
      finalAllergies = [...new Set(form.food_allergies)];
      if (newAllergyInput.trim() && !finalAllergies.includes(newAllergyInput.trim())) {
        finalAllergies.push(newAllergyInput.trim());
      }
    }

    // Package restrictions
    let finalRestrictions = [];
    if (!form.no_restrictions) {
      finalRestrictions = [...new Set(form.food_restrictions)];
      if (newRestrictionInput.trim() && !finalRestrictions.includes(newRestrictionInput.trim())) {
        finalRestrictions.push(newRestrictionInput.trim());
      }
    }

    // Package cuisines
    let finalCuisines = [...new Set(form.preferred_cuisines)];
    if (newCuisineInput.trim() && !finalCuisines.includes(newCuisineInput.trim())) {
      finalCuisines.push(newCuisineInput.trim());
    }

    const payload = {
      age: form.age ? Number(form.age) : null,
      gender: form.gender || null,
      height_cm: form.height_cm ? parseFloat(form.height_cm) : null,
      current_weight_kg: form.current_weight_kg ? parseFloat(form.current_weight_kg) : null,
      target_weight_kg: form.target_weight_kg ? parseFloat(form.target_weight_kg) : null,
      fitness_goal: form.fitness_goal || null,
      goal_timeline: form.goal_timeline || null,
      planner_type: form.planner_type || 'normal',
      dietary_preference: form.dietary_preference || null,
      food_allergies: finalAllergies,
      food_restrictions: finalRestrictions,
      health_goal: form.health_goal || null,
      activity_level: form.activity_level || null,
      preferred_cuisines: finalCuisines,
      food_dislikes: form.food_dislikes.trim() || null,
      preferred_snacks: form.preferred_snacks.trim() || null,
      preferred_breakfast: form.preferred_breakfast.trim() || null,
      preferred_lunch: form.preferred_lunch.trim() || null,
      preferred_dinner: form.preferred_dinner.trim() || null,
    };

    try {
      const resp = existingProfileId ? await updateProfile(payload) : await createProfile(payload);

      if (resp.success) {
        setSuccessMsg(
          existingProfileId
            ? '✅ Profile updated successfully in MySQL!'
            : '✅ Profile created and saved successfully in MySQL!'
        );
        if (!existingProfileId && (resp.data?.profile_id || resp.data?.id)) {
          setExistingProfileId(resp.data.profile_id || resp.data.id);
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setErrorMsg(resp.message || 'Failed to save profile. Please try again.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Server error while saving profile. Please check your connection.');
    } finally {
      setSaving(false);
    }
  };

  // Avatar initials
  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : 'MM';

  if (loading) {
    return <LoadingIndicator fullScreen text="Loading your MealMate profile..." />;
  }

  return (
    <div className="profile-page-wrapper">
      <div className="profile-page-container">
        {/* ── Top Hero Card ── */}
        <div className="profile-hero">
          <div className="profile-hero-left">
            <div className="profile-avatar">{initials}</div>
            <div className="profile-hero-text">
              <h1>My Profile</h1>
              <p>Personalize your nutrition journey with your preferences.</p>
            </div>
          </div>
          <div className="profile-hero-badge">
            🥑 Nutrition &amp; Health Profile
          </div>
        </div>

        {/* ── Profile Completion Indicator ── */}
        <div className="profile-progress-card">
          <div className="progress-header">
            <div className="progress-title-group">
              <span>Profile Completion</span>
              {completionPercentage === 100 ? (
                <span style={{ color: 'var(--color-primary)' }}>🎉 Complete</span>
              ) : (
                <span style={{ color: '#D97706' }}>In Progress</span>
              )}
            </div>
            <span className="progress-pct">{completionPercentage}%</span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${completionPercentage}%` }}></div>
          </div>
          <div className={`progress-hint ${completionPercentage === 100 ? 'complete' : ''}`}>
            {completionPercentage === 100
              ? 'Your profile is fully completed and ready for personalized meal planning recommendations!'
              : 'Complete your profile to receive personalized meal recommendations.'}
          </div>
        </div>

        {/* ── Feedback Banners ── */}
        {successMsg && (
          <div className="profile-alert success" role="alert">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="profile-alert danger" role="alert">
            ⚠️ {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* ═════════════════════════════════════════════════════════════
              SECTION 1: PERSONAL DETAILS
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-green">👤</div>
              <div>
                <h2>Personal Details</h2>
                <p>Basic account and biometrics information</p>
              </div>
            </div>
            <div className="profile-card-body">
              {/* Row 1: Name and Email (Read-only) */}
              <div className="pf-grid-2" style={{ marginBottom: '1.25rem' }}>
                <div className="pf-field">
                  <label className="pf-label">
                    Full Name <span className="pf-label-opt">(from account)</span>
                  </label>
                  <input
                    className="pf-input"
                    type="text"
                    value={user?.fullName || ''}
                    readOnly
                    title="Name registered in MealMate"
                  />
                </div>

                <div className="pf-field">
                  <label className="pf-label">
                    Email Address <span className="pf-label-opt">(from account)</span>
                  </label>
                  <input
                    className="pf-input"
                    type="email"
                    value={user?.email || ''}
                    readOnly
                    title="Account email address"
                  />
                </div>
              </div>

              {/* Row 2: Age, Gender, Height, Current Weight */}
              <div className="pf-grid-4">
                {/* Age (Required) */}
                <div className="pf-field">
                  <label className="pf-label" htmlFor="ageInput">
                    Age <span className="pf-req-star">*</span>
                    <span className="pf-label-opt">(yrs)</span>
                  </label>
                  <input
                    id="ageInput"
                    name="age"
                    className="pf-input"
                    type="number"
                    min="1"
                    max="120"
                    placeholder="e.g. 25"
                    value={form.age}
                    onChange={handleInputChange}
                    required
                  />
                  {fieldErrors.age && <span className="pf-field-error">{fieldErrors.age}</span>}
                </div>

                {/* Gender (Optional Dropdown) */}
                <div className="pf-field">
                  <label className="pf-label" htmlFor="genderSelect">
                    Gender <span className="pf-label-opt">(optional)</span>
                  </label>
                  <select
                    id="genderSelect"
                    name="gender"
                    className="pf-select"
                    value={form.gender}
                    onChange={handleInputChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>

                {/* Height (Editable by default in cm) */}
                <div className="pf-field">
                  <label className="pf-label" htmlFor="heightInput">
                    Height <span className="pf-label-opt">(cm)</span>
                  </label>
                  <div className="pf-input-with-unit">
                    <input
                      id="heightInput"
                      name="height_cm"
                      type="number"
                      min="50"
                      max="300"
                      step="0.5"
                      placeholder="e.g. 170"
                      value={form.height_cm}
                      onChange={handleInputChange}
                    />
                    <span className="pf-unit-badge">cm</span>
                  </div>
                  {fieldErrors.height_cm && (
                    <span className="pf-field-error">{fieldErrors.height_cm}</span>
                  )}
                </div>

                {/* Current Weight (Editable by default in kg) */}
                <div className="pf-field">
                  <label className="pf-label" htmlFor="weightInput">
                    Current Weight <span className="pf-label-opt">(kg)</span>
                  </label>
                  <div className="pf-input-with-unit">
                    <input
                      id="weightInput"
                      name="current_weight_kg"
                      type="number"
                      min="10"
                      max="700"
                      step="0.1"
                      placeholder="e.g. 65"
                      value={form.current_weight_kg}
                      onChange={handleInputChange}
                    />
                    <span className="pf-unit-badge">kg</span>
                  </div>
                  {fieldErrors.current_weight_kg && (
                    <span className="pf-field-error">{fieldErrors.current_weight_kg}</span>
                  )}
                </div>
              </div>

              {/* Live BMI Calculation Box */}
              {bmi && (
                <div className="bmi-display-box">
                  <div className="bmi-metrics-row">
                    <div>
                      <div className="bmi-value">{bmi}</div>
                      <div className="bmi-label">Calculated BMI</div>
                    </div>
                    <div>
                      <span className={`bmi-category ${getBMICategory(bmi).cls}`}>
                        {getBMICategory(bmi).label}
                      </span>
                      <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.35rem' }}>
                        Standard healthy adult range: 18.5 – 24.9
                      </div>
                    </div>
                  </div>
                  <div className="bmi-disclaimer">
                    ℹ️ <strong>BMI screening notice:</strong> Body Mass Index is a general screening indicator based on height and weight. It does not measure body fat percentage or muscle composition directly.
                    {form.age && Number(form.age) < 18 && (
                      <span style={{ display: 'block', marginTop: '0.2rem', color: '#D97706' }}>
                        * Standard adult BMI categories apply to ages 18 and older.
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 2: CHOOSE YOUR MEAL PLANNING STYLE
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-teal">🍱</div>
              <div>
                <h2>Choose Your Meal Planning Style</h2>
                <p>Select how MealMate organizes your daily nutrition and meal plans</p>
              </div>
            </div>
            <div className="profile-card-body">
              <div className="option-cards-grid cols-2">
                {/* Option 1: Normal Balanced Food Planner */}
                <div
                  className={`planner-style-card ${form.planner_type === 'normal' ? 'selected' : ''}`}
                  onClick={() => setForm((p) => ({ ...p, planner_type: 'normal' }))}
                >
                  <div className="planner-card-top">
                    <span className="option-card-emoji">🥗</span>
                    <span className="planner-card-badge badge-normal">Everyday Health</span>
                  </div>
                  <h3 className="planner-card-title">Normal Balanced Food Planner</h3>
                  <p className="planner-card-desc">
                    Provides everyday healthy and balanced meal recommendations without imposing a weight-loss or weight-gain calorie target.
                  </p>
                  <div className="planner-tag-list">
                    <span className="planner-tag">🥦 Vegetables</span>
                    <span className="planner-tag">🍎 Fresh Fruits</span>
                    <span className="planner-tag">🥩 Protein-Rich</span>
                    <span className="planner-tag">🌾 Healthy Carbs</span>
                    <span className="planner-tag">🥑 Healthy Fats</span>
                    <span className="planner-tag">⚖️ Balanced Meals</span>
                  </div>
                </div>

                {/* Option 2: Goal-Based Diet Planner */}
                <div
                  className={`planner-style-card ${form.planner_type === 'diet' ? 'selected' : ''}`}
                  onClick={() => setForm((p) => ({ ...p, planner_type: 'diet' }))}
                >
                  <div className="planner-card-top">
                    <span className="option-card-emoji">🎯</span>
                    <span className="planner-card-badge badge-diet">Goal Focused</span>
                  </div>
                  <h3 className="planner-card-title">Goal-Based Diet Planner</h3>
                  <p className="planner-card-desc">
                    Provides meal recommendations informed by your fitness goal, weight target, activity level and dietary preferences.
                  </p>
                  <div className="planner-tag-list">
                    <span className="planner-tag">🔥 Caloric Balance</span>
                    <span className="planner-tag">⚖️ Macro Distribution</span>
                    <span className="planner-tag">🎯 Weight Targets</span>
                    <span className="planner-tag">⚡ Activity Adjusted</span>
                    <span className="planner-tag">💪 Muscle &amp; Recovery</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 3: WEIGHT GOAL & TARGET WEIGHT
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-blue">🎯</div>
              <div>
                <h2>Weight Goal &amp; Target</h2>
                <p>Define your weight objective and target milestones</p>
              </div>
            </div>
            <div className="profile-card-body">
              {/* Goal Selection Cards */}
              <label className="pf-label" style={{ marginBottom: '0.6rem' }}>
                Primary Weight Objective
              </label>
              <div className="option-cards-grid cols-3" style={{ marginBottom: '1.5rem' }}>
                {FITNESS_GOAL_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`option-card-label ${form.fitness_goal === opt.value ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="fitness_goal"
                      value={opt.value}
                      checked={form.fitness_goal === opt.value}
                      onChange={() => handleFitnessGoalChange(opt.value)}
                    />
                    <span className="option-card-emoji">{opt.emoji}</span>
                    <div className="option-card-text">
                      <span className="option-card-title">{opt.value}</span>
                      <span className="option-card-desc">{opt.desc}</span>
                    </div>
                  </label>
                ))}
              </div>

              {/* Target Fields */}
              <div className="pf-grid-3">
                <div className="pf-field">
                  <label className="pf-label">
                    Current Weight <span className="pf-label-opt">(from Personal Details)</span>
                  </label>
                  <div className="pf-input-with-unit">
                    <input
                      type="number"
                      value={form.current_weight_kg}
                      readOnly
                      placeholder="Set above"
                      style={{ backgroundColor: 'var(--color-cream-subtle)' }}
                    />
                    <span className="pf-unit-badge">kg</span>
                  </div>
                </div>

                <div className="pf-field">
                  <label className="pf-label" htmlFor="targetWeightInput">
                    Target Weight <span className="pf-label-opt">(kg)</span>
                  </label>
                  <div className="pf-input-with-unit">
                    <input
                      id="targetWeightInput"
                      name="target_weight_kg"
                      type="number"
                      min="10"
                      max="700"
                      step="0.1"
                      placeholder="e.g. 62"
                      value={form.target_weight_kg}
                      onChange={handleInputChange}
                      disabled={form.fitness_goal === 'Maintain Weight'}
                    />
                    <span className="pf-unit-badge">kg</span>
                  </div>
                  {fieldErrors.target_weight_kg && (
                    <span className="pf-field-error">{fieldErrors.target_weight_kg}</span>
                  )}
                  {form.fitness_goal === 'Maintain Weight' && (
                    <span className="pf-helper-text">Matches current weight for maintenance.</span>
                  )}
                </div>

                <div className="pf-field">
                  <label className="pf-label" htmlFor="goalTimelineSelect">
                    Goal Timeline <span className="pf-label-opt">(optional)</span>
                  </label>
                  <select
                    id="goalTimelineSelect"
                    name="goal_timeline"
                    className="pf-select"
                    value={form.goal_timeline}
                    onChange={handleInputChange}
                  >
                    <option value="Gradual">Gradual (Sustainable &amp; Healthy)</option>
                    <option value="No specific timeline">No specific timeline</option>
                  </select>
                </div>
              </div>

              {/* Weight Difference Indicator Card */}
              {weightDifference !== null && (
                <div className="weight-diff-card">
                  <div className="weight-diff-text">
                    <span className="weight-diff-val">
                      {form.fitness_goal === 'Maintain Weight'
                        ? 'Maintaining Current Weight'
                        : `Target Difference: ${weightDifference} kg`}
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      MealMate emphasizes consistent, sustainable nutritional changes without restrictive deprivation.
                    </span>
                  </div>
                  <span
                    className={`weight-diff-badge ${
                      form.fitness_goal === 'Weight Loss'
                        ? 'diff-loss'
                        : form.fitness_goal === 'Weight Gain'
                        ? 'diff-gain'
                        : 'diff-maintain'
                    }`}
                  >
                    {form.fitness_goal}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 4: DIETARY PREFERENCES
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-green">🥗</div>
              <div>
                <h2>Dietary Preference</h2>
                <p>Choose your primary dietary pattern</p>
              </div>
            </div>
            <div className="profile-card-body">
              <div className="option-cards-grid cols-4">
                {DIETARY_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`option-card-label ${form.dietary_preference === opt.value ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="dietary_preference"
                      value={opt.value}
                      checked={form.dietary_preference === opt.value}
                      onChange={() => setForm((p) => ({ ...p, dietary_preference: opt.value }))}
                    />
                    <span className="option-card-emoji">{opt.emoji}</span>
                    <div className="option-card-text">
                      <span className="option-card-title">{opt.title}</span>
                      <span className="option-card-desc">{opt.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 5: FOOD ALLERGIES (WITH ADD OTHER OPTIONS)
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-red">⚠️</div>
              <div>
                <h2>Food Allergies</h2>
                <p>Safety first — select existing allergies or add any other allergy</p>
              </div>
            </div>
            <div className="profile-card-body">
              <div className="chip-grid">
                {/* Standard Allergies */}
                {STANDARD_ALLERGIES.map((allergy) => {
                  const isSelected = form.food_allergies.includes(allergy);
                  return (
                    <button
                      type="button"
                      key={allergy}
                      className={`chip-label ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleAllergyToggle(allergy)}
                      title={`Click to ${isSelected ? 'deselect' : 'select'} ${allergy}`}
                    >
                      <span className="chip-check-icon">{isSelected ? '✓' : '+'}</span>
                      <span>{allergy}</span>
                    </button>
                  );
                })}

                {/* Custom Allergies added by User */}
                {customAllergies.map((allergy) => {
                  const isSelected = form.food_allergies.includes(allergy);
                  return (
                    <button
                      type="button"
                      key={allergy}
                      className={`chip-label ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleAllergyToggle(allergy)}
                      title={`Click to ${isSelected ? 'deselect' : 'select'} ${allergy}`}
                    >
                      <span className="chip-check-icon">{isSelected ? '✓' : '+'}</span>
                      <span>{allergy}</span>
                      <span
                        className="chip-remove-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveCustomAllergy(allergy);
                        }}
                        title="Remove this custom allergy"
                      >
                        ✕
                      </span>
                    </button>
                  );
                })}

                {/* Mutually Exclusive No Known Allergies Option */}
                <button
                  type="button"
                  className={`chip-label chip-none ${form.no_allergies ? 'selected' : ''}`}
                  onClick={handleNoAllergiesToggle}
                  title="Click to indicate no known food allergies"
                >
                  <span className="chip-check-icon">{form.no_allergies ? '✓' : '○'}</span>
                  <span>No Known Allergies</span>
                </button>
              </div>

              {/* Add Custom / Other Allergy Input Bar */}
              <div style={{ marginTop: '1.25rem' }}>
                <label className="pf-label" style={{ fontSize: '0.82rem', marginBottom: '0.4rem' }}>
                  ➕ Add Other Allergy Option
                </label>
                <div className="pf-add-item-bar">
                  <input
                    type="text"
                    className="pf-add-item-input"
                    placeholder="Type other allergy (e.g. Sesame, Mustard, Kiwi, Corn, Sulfites)..."
                    value={newAllergyInput}
                    onChange={(e) => setNewAllergyInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomAllergy();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-add-item"
                    onClick={handleAddCustomAllergy}
                    title="Add to allergy list"
                  >
                    + Add Allergy
                  </button>
                </div>
              </div>

              {/* Safety notice */}
              <div className="safety-alert-box">
                <span>🛡️</span>
                <div>
                  <strong>Allergy Safety Protocol:</strong> Declared allergens serve as absolute safety constraints for meal planning. MealMate will strictly exclude any recipes or ingredients containing your declared allergens.
                </div>
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 6: FOOD RESTRICTIONS (WITH ADD OTHER OPTIONS)
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-orange">🚫</div>
              <div>
                <h2>Food Restrictions</h2>
                <p>Foods, ingredients, or preparations you prefer to minimize or avoid</p>
              </div>
            </div>
            <div className="profile-card-body">
              <div className="chip-grid">
                {/* Standard Restrictions */}
                {STANDARD_RESTRICTIONS.map((restr) => {
                  const isSelected = form.food_restrictions.includes(restr);
                  return (
                    <button
                      type="button"
                      key={restr}
                      className={`chip-label ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleRestrictionToggle(restr)}
                      title={`Click to ${isSelected ? 'deselect' : 'select'} ${restr}`}
                    >
                      <span className="chip-check-icon">{isSelected ? '✓' : '+'}</span>
                      <span>{restr}</span>
                    </button>
                  );
                })}

                {/* Custom Restrictions added by User */}
                {customRestrictions.map((restr) => {
                  const isSelected = form.food_restrictions.includes(restr);
                  return (
                    <button
                      type="button"
                      key={restr}
                      className={`chip-label ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleRestrictionToggle(restr)}
                      title={`Click to ${isSelected ? 'deselect' : 'select'} ${restr}`}
                    >
                      <span className="chip-check-icon">{isSelected ? '✓' : '+'}</span>
                      <span>{restr}</span>
                      <span
                        className="chip-remove-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveCustomRestriction(restr);
                        }}
                        title="Remove this custom restriction"
                      >
                        ✕
                      </span>
                    </button>
                  );
                })}

                {/* Mutually Exclusive No Restrictions Option */}
                <button
                  type="button"
                  className={`chip-label chip-none ${form.no_restrictions ? 'selected' : ''}`}
                  onClick={handleNoRestrictionsToggle}
                  title="Click to indicate no dietary restrictions"
                >
                  <span className="chip-check-icon">{form.no_restrictions ? '✓' : '○'}</span>
                  <span>No Restrictions</span>
                </button>
              </div>

              {/* Add Custom / Other Restriction Input Bar */}
              <div style={{ marginTop: '1.25rem' }}>
                <label className="pf-label" style={{ fontSize: '0.82rem', marginBottom: '0.4rem' }}>
                  ➕ Add Other Restriction Option
                </label>
                <div className="pf-add-item-bar">
                  <input
                    type="text"
                    className="pf-add-item-input"
                    placeholder="Type other restriction (e.g. Artificial sweeteners, MSG, Palm oil)..."
                    value={newRestrictionInput}
                    onChange={(e) => setNewRestrictionInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomRestriction();
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="btn-add-item"
                    onClick={handleAddCustomRestriction}
                    title="Add to restrictions list"
                  >
                    + Add Restriction
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 7: HEALTH GOAL
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-blue">🌱</div>
              <div>
                <h2>Broader Health Goal</h2>
                <p>Your overarching wellness priority</p>
              </div>
            </div>
            <div className="profile-card-body">
              <div className="option-cards-grid cols-3">
                {HEALTH_GOAL_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`option-card-label ${form.health_goal === opt.value ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="health_goal"
                      value={opt.value}
                      checked={form.health_goal === opt.value}
                      onChange={() => setForm((p) => ({ ...p, health_goal: opt.value }))}
                    />
                    <span className="option-card-emoji">{opt.emoji}</span>
                    <div className="option-card-text">
                      <span className="option-card-title">{opt.value}</span>
                      <span className="option-card-desc">{opt.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 8: ACTIVITY LEVEL
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-purple">⚡</div>
              <div>
                <h2>Activity Level</h2>
                <p>How active are you on an average week?</p>
              </div>
            </div>
            <div className="profile-card-body">
              <div className="option-cards-grid cols-3">
                {ACTIVITY_LEVEL_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`option-card-label ${form.activity_level === opt.value ? 'selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="activity_level"
                      value={opt.value}
                      checked={form.activity_level === opt.value}
                      onChange={() => setForm((p) => ({ ...p, activity_level: opt.value }))}
                    />
                    <span className="option-card-emoji">{opt.emoji}</span>
                    <div className="option-card-text">
                      <span className="option-card-title">{opt.value}</span>
                      <span className="option-card-desc">{opt.desc}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SECTION 9: MEAL PREFERENCES & CUISINES
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-card" style={{ marginBottom: '1.75rem' }}>
            <div className="profile-card-header">
              <div className="profile-card-icon icon-orange">🍽️</div>
              <div>
                <h2>Meal Preferences &amp; Cuisines</h2>
                <p>Select your favorite dishes or type custom favorites</p>
              </div>
            </div>
            <div className="profile-card-body">
              {/* Preferred Cuisines Chips */}
              <div style={{ marginBottom: '1.75rem' }}>
                <label className="pf-label" style={{ marginBottom: '0.6rem' }}>
                  Preferred Cuisines <span className="pf-label-opt">(click to select multiple)</span>
                </label>
                <div className="chip-grid">
                  {/* Standard Cuisines */}
                  {STANDARD_CUISINES.map((cuisine) => {
                    const isSelected = form.preferred_cuisines.includes(cuisine);
                    return (
                      <button
                        type="button"
                        key={cuisine}
                        className={`chip-label ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleCuisineToggle(cuisine)}
                        title={`Click to ${isSelected ? 'deselect' : 'select'} ${cuisine}`}
                      >
                        <span className="chip-check-icon">{isSelected ? '✓' : '+'}</span>
                        <span>{cuisine}</span>
                      </button>
                    );
                  })}

                  {/* Custom Cuisines added by User */}
                  {customCuisines.map((cuisine) => {
                    const isSelected = form.preferred_cuisines.includes(cuisine);
                    return (
                      <button
                        type="button"
                        key={cuisine}
                        className={`chip-label ${isSelected ? 'selected' : ''}`}
                        onClick={() => handleCuisineToggle(cuisine)}
                        title={`Click to ${isSelected ? 'deselect' : 'select'} ${cuisine}`}
                      >
                        <span className="chip-check-icon">{isSelected ? '✓' : '+'}</span>
                        <span>{cuisine}</span>
                        <span
                          className="chip-remove-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveCustomCuisine(cuisine);
                          }}
                          title="Remove this cuisine option"
                        >
                          ✕
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Add Custom / Other Cuisine Input Bar */}
                <div style={{ marginTop: '0.9rem' }}>
                  <div className="pf-add-item-bar">
                    <input
                      type="text"
                      className="pf-add-item-input"
                      placeholder="Add other cuisine (e.g. Japanese, Mexican, Lebanese, Thai)..."
                      value={newCuisineInput}
                      onChange={(e) => setNewCuisineInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomCuisine();
                        }
                      }}
                    />
                    <button
                      type="button"
                      className="btn-add-item"
                      onClick={handleAddCustomCuisine}
                      title="Add to cuisines"
                    >
                      + Add Cuisine
                    </button>
                  </div>
                </div>
              </div>

              {/* Breakfast Selection */}
              <div style={{ marginBottom: '1.5rem', background: 'var(--color-green-50)', padding: '1.1rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-primary-border)' }}>
                <label className="pf-label" htmlFor="breakfastInput">
                  🌅 Preferred Breakfast
                </label>
                <input
                  id="breakfastInput"
                  name="preferred_breakfast"
                  className="pf-input"
                  type="text"
                  placeholder="e.g. Idli & Sambar, Oats Porridge"
                  value={form.preferred_breakfast}
                  onChange={handleInputChange}
                  style={{ marginTop: '0.35rem' }}
                />
                <div className="meal-quick-chips-section">
                  <span className="meal-quick-label">Tap to add or remove options:</span>
                  <div className="meal-quick-chips">
                    {QUICK_BREAKFAST_OPTIONS.map((item) => {
                      const active = isMealItemSelected('preferred_breakfast', item);
                      return (
                        <button
                          key={item}
                          type="button"
                          className={`meal-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleMealItem('preferred_breakfast', item)}
                        >
                          {active ? '✓ ' : '+ '}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Lunch Selection */}
              <div style={{ marginBottom: '1.5rem', background: '#FFF7ED', padding: '1.1rem', borderRadius: 'var(--radius-lg)', border: '1px solid #FED7AA' }}>
                <label className="pf-label" htmlFor="lunchInput">
                  ☀️ Preferred Lunch
                </label>
                <input
                  id="lunchInput"
                  name="preferred_lunch"
                  className="pf-input"
                  type="text"
                  placeholder="e.g. Rice & Dal, Roti & Sabzi, Salad"
                  value={form.preferred_lunch}
                  onChange={handleInputChange}
                  style={{ marginTop: '0.35rem' }}
                />
                <div className="meal-quick-chips-section">
                  <span className="meal-quick-label">Tap to add or remove options:</span>
                  <div className="meal-quick-chips">
                    {QUICK_LUNCH_OPTIONS.map((item) => {
                      const active = isMealItemSelected('preferred_lunch', item);
                      return (
                        <button
                          key={item}
                          type="button"
                          className={`meal-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleMealItem('preferred_lunch', item)}
                        >
                          {active ? '✓ ' : '+ '}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Dinner Selection */}
              <div style={{ marginBottom: '1.5rem', background: '#F5F3FF', padding: '1.1rem', borderRadius: 'var(--radius-lg)', border: '1px solid #DDD6FE' }}>
                <label className="pf-label" htmlFor="dinnerInput">
                  🌙 Preferred Dinner
                </label>
                <input
                  id="dinnerInput"
                  name="preferred_dinner"
                  className="pf-input"
                  type="text"
                  placeholder="e.g. Chapati & Sabzi, Vegetable Soup"
                  value={form.preferred_dinner}
                  onChange={handleInputChange}
                  style={{ marginTop: '0.35rem' }}
                />
                <div className="meal-quick-chips-section">
                  <span className="meal-quick-label">Tap to add or remove options:</span>
                  <div className="meal-quick-chips">
                    {QUICK_DINNER_OPTIONS.map((item) => {
                      const active = isMealItemSelected('preferred_dinner', item);
                      return (
                        <button
                          key={item}
                          type="button"
                          className={`meal-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleMealItem('preferred_dinner', item)}
                        >
                          {active ? '✓ ' : '+ '}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Snacks Selection */}
              <div style={{ marginBottom: '1.5rem', background: '#ECFDF5', padding: '1.1rem', borderRadius: 'var(--radius-lg)', border: '1px solid #A7F3D0' }}>
                <label className="pf-label" htmlFor="snacksInput">
                  🍎 Preferred Snacks
                </label>
                <input
                  id="snacksInput"
                  name="preferred_snacks"
                  className="pf-input"
                  type="text"
                  placeholder="e.g. Fresh Fruits, Mixed Nuts & Almonds"
                  value={form.preferred_snacks}
                  onChange={handleInputChange}
                  style={{ marginTop: '0.35rem' }}
                />
                <div className="meal-quick-chips-section">
                  <span className="meal-quick-label">Tap to add or remove options:</span>
                  <div className="meal-quick-chips">
                    {QUICK_SNACKS_OPTIONS.map((item) => {
                      const active = isMealItemSelected('preferred_snacks', item);
                      return (
                        <button
                          key={item}
                          type="button"
                          className={`meal-chip ${active ? 'active' : ''}`}
                          onClick={() => toggleMealItem('preferred_snacks', item)}
                        >
                          {active ? '✓ ' : '+ '}
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Food Dislikes */}
              <div className="pf-field">
                <label className="pf-label" htmlFor="dislikesInput">
                  ❌ Food Dislikes <span className="pf-label-opt">(ingredients you dislike or avoid)</span>
                </label>
                <input
                  id="dislikesInput"
                  name="food_dislikes"
                  className="pf-input"
                  type="text"
                  placeholder="e.g. Bitter gourd, raw onions, eggplant, mushrooms"
                  value={form.food_dislikes}
                  onChange={handleInputChange}
                />
              </div>
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
              SAVE & ACTION BAR
             ═════════════════════════════════════════════════════════════ */}
          <div className="profile-save-bar">
            <button
              type="button"
              className="btn-profile-cancel"
              onClick={() => navigate('/dashboard')}
            >
              Back to Dashboard
            </button>
            <button
              type="submit"
              className="btn-profile-save"
              disabled={saving}
            >
              {saving ? (
                <>⏳ Saving to MySQL...</>
              ) : existingProfileId ? (
                <>💾 Update Profile</>
              ) : (
                <>✅ Save Profile</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
