import { db } from "./index";
import { assessments, questions, user, account } from "./schema";
import { auth } from "../lib/auth";
import { eq } from "drizzle-orm";

async function main() {
  console.log("Seeding database...");
  const now = new Date();

  // 1. Seed Admin Account
  const adminEmail = "admin@assessment.com";
  const adminPassword = "adminpassword123";

  // Clean up existing admin if present to re-seed correctly
  await db.delete(user).where(eq(user.email, adminEmail));

  console.log("Creating admin account via Better Auth API...");
  const res = await auth.api.signUpEmail({
    body: {
      email: adminEmail,
      password: adminPassword,
      name: "System Admin",
    },
  });

  if (res?.user?.id) {
    await db.update(user).set({ role: "admin" }).where(eq(user.id, res.user.id));
    console.log("Admin account created and role set successfully.");
  }

  // 2. Seed Assessment 1
  const assessmentId = "diag-assess-1";
  const existingAssessment = await db.select().from(assessments).where(eq(assessments.id, assessmentId)).limit(1);

  if (existingAssessment.length === 0) {
    await db.insert(assessments).values({
      id: assessmentId,
      title: "Assessment 1",
      subject: "Probability & Statistics",
      description: "Diagnostic assessment evaluating probability concepts, Bayes' theorem, variables, distributions, and statistics.",
      durationMinutes: 30,
      questionsPerAttempt: 25,
      maxAttempts: 1,
      randomizeQuestions: true,
      randomizeOptions: true,
      negativeMarking: false,
      negativeMarks: 0.0,
      showScore: true,
      showCorrectAnswers: false,
      showExplanations: false,
      status: "published",
      createdAt: now,
      updatedAt: now,
    });
    console.log("Assessment 1 created.");
  } else {
    console.log("Assessment 1 already exists.");
  }

  // 3. Seed 100 questions
  console.log("Seeding question bank (~100 questions)...");
  
  // Clear existing questions for this assessment first to prevent duplicates
  await db.delete(questions).where(eq(questions.assessmentId, assessmentId));

  const rawQuestions = [
    {
      questionText: "What is the probability of flipping a fair coin and getting heads?",
      optionA: "0.25", optionB: "0.5", optionC: "0.75", optionD: "1.0",
      correctAnswer: "B", topic: "Probability", difficulty: "easy" as const,
      explanation: "A fair coin has two equally likely outcomes (heads/tails). P(Heads) = 1/2 = 0.5."
    },
    {
      questionText: "If P(A) = 0.3, P(B) = 0.4, and A and B are independent events, what is P(A and B)?",
      optionA: "0.7", optionB: "0.12", optionC: "0.1", optionD: "0.75",
      correctAnswer: "B", topic: "Probability", difficulty: "easy" as const,
      explanation: "For independent events, P(A and B) = P(A) * P(B) = 0.3 * 0.4 = 0.12."
    },
    {
      questionText: "Two cards are drawn without replacement from a standard deck of 52 cards. What is the probability that both are aces?",
      optionA: "1/221", optionB: "1/169", optionC: "4/663", optionD: "1/26",
      correctAnswer: "A", topic: "Probability", difficulty: "medium" as const,
      explanation: "P(both Aces) = (4/52) * (3/51) = (1/13) * (1/17) = 1/221."
    },
    {
      questionText: "A bag contains 5 red and 3 blue marbles. If two marbles are drawn at random with replacement, what is the probability that both are red?",
      optionA: "25/64", optionB: "5/14", optionC: "15/64", optionD: "5/8",
      correctAnswer: "A", topic: "Probability", difficulty: "easy" as const,
      explanation: "With replacement, P(both red) = (5/8) * (5/8) = 25/64."
    },
    {
      questionText: "If a fair six-sided die is rolled twice, what is the probability of rolling a sum of 7?",
      optionA: "1/6", optionB: "5/36", optionC: "1/12", optionD: "7/36",
      correctAnswer: "A", topic: "Probability", difficulty: "medium" as const,
      explanation: "Sum of 7 outcomes: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) which are 6 out of 36. 6/36 = 1/6."
    },
    {
      questionText: "Which of the following represents the sample space of flipping a coin twice?",
      optionA: "{H, T}", optionB: "{HH, TT}", optionC: "{HH, HT, TH, TT}", optionD: "{H, T, HT, TH}",
      correctAnswer: "C", topic: "Probability", difficulty: "easy" as const,
      explanation: "Flipping a coin twice yields 2^2 = 4 outcomes: HH, HT, TH, TT."
    },
    {
      questionText: "What is the probability of drawing a face card (Jack, Queen, King) from a standard deck of 52 cards?",
      optionA: "3/13", optionB: "1/13", optionC: "4/13", optionD: "12/52",
      correctAnswer: "A", topic: "Probability", difficulty: "easy" as const,
      explanation: "There are 12 face cards in a deck. 12/52 = 3/13."
    },
    {
      questionText: "If P(A) = 0.6, P(B) = 0.5, and P(A or B) = 0.8, what is P(A and B)?",
      optionA: "0.3", optionB: "0.1", optionC: "0.2", optionD: "0.4",
      correctAnswer: "A", topic: "Probability", difficulty: "medium" as const,
      explanation: "P(A or B) = P(A) + P(B) - P(A and B) => 0.8 = 0.6 + 0.5 - P(A and B) => P(A and B) = 0.3."
    },
    {
      questionText: "If two events A and B are mutually exclusive, what is P(A and B)?",
      optionA: "0", optionB: "P(A) * P(B)", optionC: "P(A) + P(B)", optionD: "1",
      correctAnswer: "A", topic: "Probability", difficulty: "easy" as const,
      explanation: "Mutually exclusive events cannot happen at the same time, so P(A and B) = 0."
    },
    {
      questionText: "What is P(A | B) defined as, assuming P(B) > 0?",
      optionA: "P(A and B) / P(B)", optionB: "P(A and B) / P(A)", optionC: "P(A) * P(B)", optionD: "P(A) / P(B)",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "easy" as const,
      explanation: "Conditional probability formula: P(A | B) = P(A and B) / P(B)."
    },
    {
      questionText: "If P(A) = 0.5, P(B) = 0.4, and P(A | B) = 0.3, what is P(A and B)?",
      optionA: "0.12", optionB: "0.2", optionC: "0.15", optionD: "0.08",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "medium" as const,
      explanation: "P(A and B) = P(A | B) * P(B) = 0.3 * 0.4 = 0.12."
    },
    {
      questionText: "A pair of fair dice is rolled. What is the probability that the sum is 8 given that both dice show even numbers?",
      optionA: "1/3", optionB: "1/9", optionC: "1/4", optionD: "3/36",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "hard" as const,
      explanation: "Even numbers sample space: {(2,2),(2,4),(2,6),(4,2),(4,4),(4,6),(6,2),(6,4),(6,6)} - size 9. Sum=8 are: (2,6),(4,4),(6,2) - size 3. P = 3/9 = 1/3."
    },
    {
      questionText: "If P(A) = 0.7, P(B) = 0.5, and A and B are independent, what is P(B | A)?",
      optionA: "0.5", optionB: "0.7", optionC: "0.35", optionD: "0.2",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "easy" as const,
      explanation: "Independence means P(B | A) = P(B) = 0.5."
    },
    {
      questionText: "A box has 3 red and 7 green pens. Two pens are drawn without replacement. What is the probability that the second pen is green given that the first pen was red?",
      optionA: "7/9", optionB: "7/10", optionC: "6/9", optionD: "2/3",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "medium" as const,
      explanation: "After drawing a red pen, 2 red and 7 green remain (9 total). Probability next is green is 7/9."
    },
    {
      questionText: "If P(A) = 0.25, P(B) = 0.6, and P(A or B) = 0.7, what is P(A | B)?",
      optionA: "0.25", optionB: "0.15", optionC: "0.4", optionD: "0.1",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "hard" as const,
      explanation: "P(A and B) = P(A)+P(B)-P(A or B) = 0.25+0.6-0.7 = 0.15. P(A|B) = 0.15/0.6 = 0.25."
    },
    {
      questionText: "A diagnostic test is 90% accurate for detecting a disease. If P(Disease) = 0.01, what is P(Positive Test)?",
      optionA: "0.108", optionB: "0.090", optionC: "0.010", optionD: "0.990",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "hard" as const,
      explanation: "P(Pos) = P(Pos|Dis)*P(Dis) + P(Pos|NDis)*P(NDis) = 0.9*0.01 + 0.1*0.99 = 0.009 + 0.099 = 0.108."
    },
    {
      questionText: "If P(A) = 0.8 and P(B) = 0.2, and A and B are mutually exclusive, what is P(A | B)?",
      optionA: "0", optionB: "0.8", optionC: "0.16", optionD: "1.0",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "easy" as const,
      explanation: "Since they are mutually exclusive, P(A and B) = 0, which makes P(A | B) = 0."
    },
    {
      questionText: "If P(A | B) = 0.8 and P(B) = 0.3, what is P(A and B)?",
      optionA: "0.24", optionB: "0.375", optionC: "0.11", optionD: "0.8",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "easy" as const,
      explanation: "P(A and B) = P(A | B) * P(B) = 0.8 * 0.3 = 0.24."
    },
    {
      questionText: "Which theorem describes the probability of an event, based on prior knowledge of conditions that might be related to the event?",
      optionA: "Bayes' Theorem", optionB: "Central Limit Theorem", optionC: "Law of Large Numbers", optionD: "Chebyshev's Inequality",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "easy" as const,
      explanation: "Bayes' Theorem relates conditional and marginal probabilities of random events."
    },
    {
      questionText: "In Bayes' Theorem, what is P(A|B) called?",
      optionA: "Posterior probability", optionB: "Prior probability", optionC: "Likelihood", optionD: "Evidence",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "easy" as const,
      explanation: "P(A|B) is the posterior probability, representing the probability after B is observed."
    },
    {
      questionText: "In Bayes' Theorem, what is P(A) called?",
      optionA: "Prior probability", optionB: "Posterior probability", optionC: "Likelihood", optionD: "Evidence",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "easy" as const,
      explanation: "P(A) is the prior probability, representing the probability before B is observed."
    },
    {
      questionText: "A test for a disease has a sensitivity of 99% and specificity of 95%. If the disease prevalence is 1%, what is the probability that a person who tests positive actually has the disease?",
      optionA: "16.7%", optionB: "99.0%", optionC: "95.0%", optionD: "1.0%",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "hard" as const,
      explanation: "P(D|+) = (0.99*0.01) / (0.99*0.01 + 0.05*0.99) = 0.0099 / (0.0099 + 0.0495) ≈ 16.7%."
    },
    {
      questionText: "A factory uses three machines A, B, and C. A produces 50%, B produces 30%, and C produces 20% of bolts. Defect rates are 1% for A, 2% for B, and 3% for C. If a bolt is defective, what is the probability it was from Machine A?",
      optionA: "29.4%", optionB: "50.0%", optionC: "1.7%", optionD: "33.3%",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "hard" as const,
      explanation: "Defect probability P(D) = 0.5*0.01 + 0.3*0.02 + 0.2*0.03 = 0.017. P(A|D) = (0.5*0.01)/0.017 ≈ 29.4%."
    },
    {
      questionText: "Suppose 60% of students study. Of those who study, 90% pass. Of those who do not, 40% pass. If a student passes, what is the probability that they studied?",
      optionA: "77.1%", optionB: "90.0%", optionC: "60.0%", optionD: "54.0%",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "medium" as const,
      explanation: "P(Pass) = 0.6*0.9 + 0.4*0.4 = 0.7. P(Studied|Pass) = (0.6*0.9) / 0.7 ≈ 77.1%."
    },
    {
      questionText: "Three identical cards: one is red/red, one is black/black, one is red/black. A card is drawn, showing red. What is the probability that the other side is red?",
      optionA: "2/3", optionB: "1/2", optionC: "1/3", optionD: "1",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "hard" as const,
      explanation: "Out of 3 possible red faces we could see, 2 belong to the double-red card. Thus probability is 2/3."
    },
    {
      questionText: "An email filter flags 95% of spam as spam, and 2% of legit mail as spam. If 10% of mail is spam, what is P(Spam | Flagged)?",
      optionA: "84.1%", optionB: "95.0%", optionC: "10.0%", optionD: "18.0%",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "hard" as const,
      explanation: "P(Flagged) = 0.10*0.95 + 0.90*0.02 = 0.113. P(Spam|Flagged) = 0.095 / 0.113 ≈ 84.1%."
    },
    {
      questionText: "Line X produces 70% of items (3% defect rate). Line Y produces 30% (5% defect rate). If an item is defective, what is the probability it came from Line Y?",
      optionA: "41.7%", optionB: "30.0%", optionC: "58.3%", optionD: "15.0%",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "medium" as const,
      explanation: "P(Defect) = 0.7*0.03 + 0.3*0.05 = 0.036. P(Y|Defect) = (0.3*0.05) / 0.036 ≈ 41.7%."
    },
    {
      questionText: "Which of the following is a key property of a discrete probability mass function (PMF)?",
      optionA: "The sum of all probabilities equals 1", optionB: "All probabilities are strictly greater than 0.5", optionC: "It is always continuous", optionD: "Its integral is 1",
      correctAnswer: "A", topic: "Random Variables", difficulty: "easy" as const,
      explanation: "A discrete PMF must sum to exactly 1 over all possible outcomes."
    },
    {
      questionText: "For a continuous random variable X, what is the probability that X takes on an exact single value, P(X = c)?",
      optionA: "0", optionB: "0.5", optionC: "1", optionD: "P(X <= c)",
      correctAnswer: "A", topic: "Random Variables", difficulty: "medium" as const,
      explanation: "For any continuous distribution, the probability of hitting an exact real number is 0."
    },
    {
      questionText: "What is the Cumulative Distribution Function (CDF), F(x), defined as?",
      optionA: "P(X <= x)", optionB: "P(X >= x)", optionC: "P(X = x)", optionD: "P(X > x)",
      correctAnswer: "A", topic: "Random Variables", difficulty: "easy" as const,
      explanation: "By definition, the CDF F(x) = P(X <= x)."
    },
    {
      questionText: "If a random variable X has a PDF f(x), how is P(a <= X <= b) calculated?",
      optionA: "Integral of f(x) from a to b", optionB: "f(b) - f(a)", optionC: "f(a) + f(b)", optionD: "f'(x) at b - a",
      correctAnswer: "A", topic: "Random Variables", difficulty: "medium" as const,
      explanation: "Probability of a continuous variable falling in an interval is the area under PDF, i.e. the integral."
    },
    {
      questionText: "If X is discrete with values {1, 2, 3} and P(X=1)=0.2, P(X=2)=0.5, P(X=3)=0.3, what is F(2)?",
      optionA: "0.7", optionB: "0.5", optionC: "0.2", optionD: "1.0",
      correctAnswer: "A", topic: "Random Variables", difficulty: "easy" as const,
      explanation: "F(2) = P(X <= 2) = P(X=1) + P(X=2) = 0.2 + 0.5 = 0.7."
    },
    {
      questionText: "Which of the following random variables is continuous?",
      optionA: "The height of a randomly selected student", optionB: "The number of heads in 10 coin flips", optionC: "The number of cars passing a toll booth in an hour", optionD: "The result of rolling a fair die",
      correctAnswer: "A", topic: "Random Variables", difficulty: "easy" as const,
      explanation: "Height can take any real value in a range, making it continuous. The others are discrete counts."
    },
    {
      questionText: "If a random variable X can take any real value between 0 and 1, it is classified as:",
      optionA: "Continuous", optionB: "Discrete", optionC: "Qualitative", optionD: "Binary",
      correctAnswer: "A", topic: "Random Variables", difficulty: "easy" as const,
      explanation: "A variable that can take any value in an interval of real numbers is continuous."
    },
    {
      questionText: "A discrete random variable X has PMF P(X=x) = kx for x = 1, 2, 3. What is the value of k?",
      optionA: "1/6", optionB: "1/3", optionC: "1/2", optionD: "1",
      correctAnswer: "A", topic: "Random Variables", difficulty: "medium" as const,
      explanation: "Sum of PMF must be 1. k(1) + k(2) + k(3) = 6k = 1 => k = 1/6."
    },
    {
      questionText: "What is the expected value E[X] of a random variable X with PDF f(x) over the real numbers?",
      optionA: "Integral of x * f(x) dx", optionB: "Integral of f(x) dx", optionC: "Integral of x^2 * f(x) dx", optionD: "Integral of f(x)/x dx",
      correctAnswer: "A", topic: "Random Variables", difficulty: "medium" as const,
      explanation: "E[X] is defined as the integral of x * f(x) dx over the domain."
    },
    {
      questionText: "What is the mean of a dataset defined as?",
      optionA: "The sum of all values divided by the count", optionB: "The middle value when sorted", optionC: "The most frequent value", optionD: "The difference between max and min",
      correctAnswer: "A", topic: "Mean", difficulty: "easy" as const,
      explanation: "The arithmetic mean is the sum of all data values divided by the number of values."
    },
    {
      questionText: "What is the median of the dataset {3, 7, 9, 4, 6}?",
      optionA: "6", optionB: "5.8", optionC: "7", optionD: "4",
      correctAnswer: "A", topic: "Mean", difficulty: "easy" as const,
      explanation: "Sorted: {3, 4, 6, 7, 9}. The middle value is 6."
    },
    {
      questionText: "For the dataset {2, 2, 3, 4, 7, 8, 9}, what is the mode?",
      optionA: "2", optionB: "5", optionC: "4.5", optionD: "3",
      correctAnswer: "A", topic: "Mean", difficulty: "easy" as const,
      explanation: "The mode is the most frequently occurring value in the dataset, which is 2."
    },
    {
      questionText: "Which of the following is a measure of dispersion?",
      optionA: "Standard Deviation", optionB: "Mean", optionC: "Median", optionD: "Mode",
      correctAnswer: "A", topic: "Standard Deviation", difficulty: "easy" as const,
      explanation: "Standard deviation measures the spread or dispersion of a dataset. Others measure central tendency."
    },
    {
      questionText: "What is the relationship between variance and standard deviation?",
      optionA: "Standard deviation is the square root of variance", optionB: "Variance is the square root of standard deviation", optionC: "They are equal", optionD: "Variance is double standard deviation",
      correctAnswer: "A", topic: "Variance", difficulty: "easy" as const,
      explanation: "Standard deviation (sigma) is the positive square root of variance (sigma^2)."
    },
    {
      questionText: "If the variance of a dataset is 25, what is the standard deviation?",
      optionA: "5", optionB: "625", optionC: "12.5", optionD: "50",
      correctAnswer: "A", topic: "Standard Deviation", difficulty: "easy" as const,
      explanation: "SD = sqrt(Variance) = sqrt(25) = 5."
    },
    {
      questionText: "If every value in a dataset is multiplied by 3, what happens to the variance?",
      optionA: "It is multiplied by 9", optionB: "It is multiplied by 3", optionC: "It remains unchanged", optionD: "It is multiplied by 6",
      correctAnswer: "A", topic: "Variance", difficulty: "medium" as const,
      explanation: "Scaling property: Var(aX) = a^2 * Var(X). Multiplying by 3 scales variance by 3^2 = 9."
    },
    {
      questionText: "If every value in a dataset is increased by 5, what happens to the standard deviation?",
      optionA: "It remains unchanged", optionB: "It increases by 5", optionC: "It increases by 25", optionD: "It is multiplied by 5",
      correctAnswer: "A", topic: "Standard Deviation", difficulty: "medium" as const,
      explanation: "Adding a constant to all data points shifts the distribution but does not change its dispersion/SD."
    },
    {
      questionText: "The expected value of a constant C, E[C], is equal to:",
      optionA: "C", optionB: "0", optionC: "1", optionD: "C * E[X]",
      correctAnswer: "A", topic: "Mean", difficulty: "easy" as const,
      explanation: "The average value of a constant is always the constant itself. E[C] = C."
    },
    {
      questionText: "If X and Y are independent random variables, Var(X - Y) is equal to:",
      optionA: "Var(X) + Var(Y)", optionB: "Var(X) - Var(Y)", optionC: "Var(X) + Var(Y) - 2Cov(X,Y)", optionD: "Var(X) - Var(Y) - 2Cov(X,Y)",
      correctAnswer: "A", topic: "Variance", difficulty: "medium" as const,
      explanation: "For independent variables, Var(X - Y) = Var(X) + (-1)^2 Var(Y) = Var(X) + Var(Y)."
    },
    {
      questionText: "If a random variable X has mean 10 and variance 4, what is the expected value of X^2?",
      optionA: "104", optionB: "116", optionC: "96", optionD: "100",
      correctAnswer: "A", topic: "Variance", difficulty: "hard" as const,
      explanation: "Var(X) = E[X^2] - (E[X])^2 => 4 = E[X^2] - 100 => E[X^2] = 104."
    },
    {
      questionText: "Which probability distribution model represents the number of successes in a fixed number of independent Bernoulli trials?",
      optionA: "Binomial", optionB: "Poisson", optionC: "Normal", optionD: "Exponential",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "The Binomial distribution models independent yes/no trials with constant success probability."
    },
    {
      questionText: "What are the parameters of a Binomial distribution?",
      optionA: "n (number of trials) and p (probability of success)", optionB: "lambda (rate parameter)", optionC: "mu (mean) and sigma (standard deviation)", optionD: "alpha and beta",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "Binomial distributions require the number of trials n and the success probability p."
    },
    {
      questionText: "A fair coin is flipped 5 times. What is the probability of getting exactly 3 heads?",
      optionA: "5/16", optionB: "1/2", optionC: "5/32", optionD: "3/5",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "medium" as const,
      explanation: "P(X=3) = 5C3 * (0.5)^3 * (0.5)^2 = 10 * 1/32 = 10/32 = 5/16."
    },
    {
      questionText: "Which distribution is typically used to model the number of times an event occurs in a fixed interval of time or space?",
      optionA: "Poisson", optionB: "Binomial", optionC: "Normal", optionD: "Geometric",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "Poisson distribution is used to model event rates in continuous intervals."
    },
    {
      questionText: "For a Poisson distribution with parameter lambda = 3, what is the variance?",
      optionA: "3", optionB: "9", optionC: "1.73", optionD: "1.5",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "A key property of the Poisson distribution is that its mean equals its variance (which is lambda)."
    },
    {
      questionText: "If the average rate of customers arriving is 2 per minute, what is the probability of exactly 0 customers in a minute?",
      optionA: "e^(-2)", optionB: "2 * e^(-2)", optionC: "1 - e^(-2)", optionD: "0.5",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "medium" as const,
      explanation: "Poisson PMF: P(X=0) = (e^-lambda * lambda^0) / 0! = e^-2."
    },
    {
      questionText: "The Normal distribution is symmetric about its:",
      optionA: "Mean", optionB: "Standard Deviation", optionC: "Variance", optionD: "Range",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "The normal curve is symmetric around its central peak, which is its mean."
    },
    {
      questionText: "What is the mean and standard deviation of the standard normal distribution?",
      optionA: "Mean = 0, Standard Deviation = 1", optionB: "Mean = 1, Standard Deviation = 0", optionC: "Mean = 0, Standard Deviation = 0", optionD: "Mean = 1, Standard Deviation = 1",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "Standard normal distribution is defined with mu = 0 and sigma = 1."
    },
    {
      questionText: "Approximately what percentage of data falls within one standard deviation of the mean in a Normal distribution?",
      optionA: "68%", optionB: "95%", optionC: "99.7%", optionD: "50%",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "Under the empirical rule, ~68.2% of data falls within +/- 1 standard deviation of the mean."
    },
    {
      questionText: "Approximately what percentage of data falls within two standard deviations of the mean in a Normal distribution?",
      optionA: "95%", optionB: "68%", optionC: "99.7%", optionD: "90%",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "Under the empirical rule, ~95.4% of data falls within +/- 2 standard deviations of the mean."
    },
    {
      questionText: "What z-score corresponds to a value that is exactly equal to the mean?",
      optionA: "0", optionB: "1", optionC: "-1", optionD: "1.96",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "z = (x - mean)/SD. Since x = mean, z = 0."
    },
    {
      questionText: "If a student's score has a z-score of +1.5 in an exam with mean 70 and standard deviation 10, what was their actual score?",
      optionA: "85", optionB: "75", optionC: "80", optionD: "90",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "medium" as const,
      explanation: "Score = Mean + z * SD = 70 + 1.5 * 10 = 85."
    },
    {
      questionText: "If X follows a Binomial distribution with n = 100 and p = 0.2, what is the expected value of X?",
      optionA: "20", optionB: "80", optionC: "4", optionD: "16",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "Expected value of Binomial E[X] = n * p = 100 * 0.2 = 20."
    },
    {
      questionText: "For a Binomial distribution with n = 100 and p = 0.2, what is the variance of X?",
      optionA: "16", optionB: "20", optionC: "4", optionD: "8",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "medium" as const,
      explanation: "Variance of Binomial Var(X) = n * p * (1-p) = 100 * 0.2 * 0.8 = 16."
    },
    {
      questionText: "Which continuous distribution has a memoryless property?",
      optionA: "Exponential", optionB: "Normal", optionC: "Poisson", optionD: "Binomial",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "medium" as const,
      explanation: "The Exponential distribution is the unique continuous memoryless distribution."
    },
    {
      questionText: "A continuous random variable X follows a uniform distribution U(2, 8). What is its PDF f(x) for 2 <= x <= 8?",
      optionA: "1/6", optionB: "1/8", optionC: "1/2", optionD: "1/10",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "medium" as const,
      explanation: "PDF of U(a,b) is 1/(b-a). Here 1/(8-2) = 1/6."
    },
    {
      questionText: "If X ~ N(50, 16), what is the standard deviation of X?",
      optionA: "4", optionB: "16", optionC: "50", optionD: "8",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "In N(mu, sigma^2), the second parameter 16 is variance, so standard deviation is sqrt(16) = 4."
    },
    {
      questionText: "What is the probability of success in a single Bernoulli trial if the variance of the trial is maximum?",
      optionA: "0.5", optionB: "0.25", optionC: "0.75", optionD: "1.0",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "hard" as const,
      explanation: "Variance = p(1-p). Maximizing p(1-p) yields p = 0.5."
    },
    {
      questionText: "Which theorem states that the sample mean of a large number of independent variables will be approximately normal?",
      optionA: "Central Limit Theorem", optionB: "Law of Large Numbers", optionC: "Chebyshev's Theorem", optionD: "Bayes' Theorem",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "The Central Limit Theorem describes the convergence of sample means to normality."
    },
    {
      questionText: "For the Central Limit Theorem to apply, a common rule of thumb is that the sample size n should be at least:",
      optionA: "30", optionB: "10", optionC: "100", optionD: "5",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "In standard statistics, n >= 30 is the common rule of thumb for CLT applicability."
    },
    {
      questionText: "What measures the strength and direction of the linear relationship between two variables?",
      optionA: "Correlation Coefficient", optionB: "Covariance", optionC: "Regression Slope", optionD: "Variance",
      correctAnswer: "A", topic: "Correlation", difficulty: "easy" as const,
      explanation: "Pearson's correlation coefficient r measures linear strength and direction."
    },
    {
      questionText: "What is the range of values for Pearson's correlation coefficient (r)?",
      optionA: "Between -1 and +1", optionB: "Between 0 and 1", optionC: "Any real number", optionD: "Between -infinity and +infinity",
      correctAnswer: "A", topic: "Correlation", difficulty: "easy" as const,
      explanation: "Correlation is bounded: -1 <= r <= 1."
    },
    {
      questionText: "A correlation coefficient of r = -0.9 indicates:",
      optionA: "A strong negative linear relationship", optionB: "A weak negative linear relationship", optionC: "No relationship", optionD: "A strong positive linear relationship",
      correctAnswer: "A", topic: "Correlation", difficulty: "easy" as const,
      explanation: "An r close to -1 implies a strong negative linear association."
    },
    {
      questionText: "A correlation coefficient of r = 0 indicates:",
      optionA: "No linear relationship", optionB: "No relationship of any kind", optionC: "A perfect relationship", optionD: "A weak positive relationship",
      correctAnswer: "A", topic: "Correlation", difficulty: "easy" as const,
      explanation: "An r of 0 means there is no linear association between the two variables."
    },
    {
      questionText: "What is the relationship between covariance and correlation?",
      optionA: "Correlation is normalized covariance", optionB: "They are the same", optionC: "Covariance is normalized correlation", optionD: "Correlation is always larger than covariance",
      correctAnswer: "A", topic: "Correlation", difficulty: "medium" as const,
      explanation: "Correlation r = Cov(X,Y)/(sd(X)*sd(Y)), which is covariance normalized by standard deviations."
    },
    {
      questionText: "If the correlation coefficient between X and Y is 0.8, what percentage of the variance in Y is explained by X in a simple linear regression?",
      optionA: "64%", optionB: "80%", optionC: "20%", optionD: "36%",
      correctAnswer: "A", topic: "Regression", difficulty: "medium" as const,
      explanation: "R^2 (coefficient of determination) = r^2 = (0.8)^2 = 0.64 = 64%."
    },
    {
      questionText: "In a simple linear regression equation Y = b0 + b1*X, what does b1 represent?",
      optionA: "The slope of the regression line", optionB: "The Y-intercept", optionC: "The correlation coefficient", optionD: "The standard error",
      correctAnswer: "A", topic: "Regression", difficulty: "easy" as const,
      explanation: "In linear models, b1 represents the rate of change of Y per unit change in X (the slope)."
    },
    {
      questionText: "In the regression line Y = 3 + 2X, if X increases by 2 units, what is the expected change in Y?",
      optionA: "Increase of 4 units", optionB: "Increase of 2 units", optionC: "Increase of 3 units", optionD: "Increase of 7 units",
      correctAnswer: "A", topic: "Regression", difficulty: "medium" as const,
      explanation: "Change in Y = slope * change in X = 2 * 2 = 4 units."
    },
    {
      questionText: "The method commonly used to find the best-fitting line in simple linear regression is called:",
      optionA: "Ordinary Least Squares (OLS)", optionB: "Maximum Likelihood Estimation (MLE)", optionC: "Gradient Descent", optionD: "Pearson's Method",
      correctAnswer: "A", topic: "Regression", difficulty: "easy" as const,
      explanation: "Ordinary Least Squares minimizes the sum of squared vertical residuals to find the regression line."
    },
    {
      questionText: "If Cov(X, Y) = 12, Var(X) = 9, and Var(Y) = 16, what is the correlation coefficient r?",
      optionA: "1.0", optionB: "0.5", optionC: "0.83", optionD: "0.75",
      correctAnswer: "A", topic: "Correlation", difficulty: "medium" as const,
      explanation: "r = 12 / (sqrt(9)*sqrt(16)) = 12 / (3 * 4) = 12/12 = 1.0."
    },
    {
      questionText: "If the regression equation is Y = 5 - 1.2X, what is the correlation between X and Y?",
      optionA: "Negative", optionB: "Positive", optionC: "Zero", optionD: "Cannot be determined",
      correctAnswer: "A", topic: "Regression", difficulty: "medium" as const,
      explanation: "The slope coefficient is negative (-1.2), indicating a negative correlation."
    },
    {
      questionText: "If two variables X and Y are independent, what is their covariance?",
      optionA: "0", optionB: "1", optionC: "Positive", optionD: "Negative",
      correctAnswer: "A", topic: "Correlation", difficulty: "medium" as const,
      explanation: "Independent variables have no relationship, so their covariance is exactly 0."
    },
    {
      questionText: "If X and Y have correlation r = 0, they are:",
      optionA: "Uncorrelated", optionB: "Independent", optionC: "Dependent", optionD: "Positively correlated",
      correctAnswer: "A", topic: "Correlation", difficulty: "medium" as const,
      explanation: "r = 0 implies there is no linear association, meaning they are uncorrelated."
    },
    {
      questionText: "Which of the following is NOT an assumption of simple linear regression?",
      optionA: "Multicollinearity", optionB: "Linearity", optionC: "Homoscedasticity", optionD: "Normality of residuals",
      correctAnswer: "A", topic: "Regression", difficulty: "hard" as const,
      explanation: "Multicollinearity is only a concern in multiple regression (multiple predictors), not simple regression."
    },
    {
      questionText: "What are the residuals in a regression analysis?",
      optionA: "The difference between observed and predicted values", optionB: "The errors in the independent variable", optionC: "The values discarded from the analysis", optionD: "The slope of the line",
      correctAnswer: "A", topic: "Regression", difficulty: "easy" as const,
      explanation: "Residual = Observed Y - Predicted Y."
    },
    {
      questionText: "A scatter plot shows points closely clustered around a line sloping upwards. This indicates:",
      optionA: "Strong positive correlation", optionB: "Strong negative correlation", optionC: "Weak negative correlation", optionD: "No correlation",
      correctAnswer: "A", topic: "Correlation", difficulty: "easy" as const,
      explanation: "Upward sloping clustering represents positive correlation."
    },
    {
      questionText: "If Var(X) = 4, Var(Y) = 9, and Cov(X,Y) = 3, what is the correlation coefficient?",
      optionA: "0.5", optionB: "0.25", optionC: "0.33", optionD: "0.75",
      correctAnswer: "A", topic: "Correlation", difficulty: "medium" as const,
      explanation: "r = 3 / (sqrt(4)*sqrt(9)) = 3 / (2*3) = 0.5."
    },
    {
      questionText: "What is homoscedasticity in regression analysis?",
      optionA: "Constant variance of the residuals", optionB: "Non-constant variance of residuals", optionC: "Normality of variables", optionD: "Independence of variables",
      correctAnswer: "A", topic: "Regression", difficulty: "hard" as const,
      explanation: "Homoscedasticity means the error terms (residuals) have constant variance across all levels of X."
    },
    {
      questionText: "The coefficient of determination R^2 is defined as:",
      optionA: "Explained Sum of Squares / Total Sum of Squares", optionB: "Residual Sum of Squares / Total Sum of Squares", optionC: "Total Sum of Squares / Explained Sum of Squares", optionD: "Explained / Residual",
      correctAnswer: "A", topic: "Regression", difficulty: "medium" as const,
      explanation: "R^2 = ESS / TSS, measuring the proportion of total variance explained by the model."
    },
    {
      questionText: "What type of scale is used for variables like 'Gender' or 'Eye Color'?",
      optionA: "Nominal", optionB: "Ordinal", optionC: "Interval", optionD: "Ratio",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "Nominal scale is for categories with no intrinsic ordering."
    },
    {
      questionText: "What type of scale is used for 'Temperature in Celsius'?",
      optionA: "Interval", optionB: "Ratio", optionC: "Nominal", optionD: "Ordinal",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "Celsius has equal distance units but no absolute zero, making it an Interval scale."
    },
    {
      questionText: "Which of the following is a parameter (as opposed to a statistic)?",
      optionA: "Population mean (mu)", optionB: "Sample mean (x-bar)", optionC: "Sample variance (s^2)", optionD: "Sample standard deviation (s)",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "Parameters describe population characteristics (like mu). Statistics describe sample properties."
    },
    {
      questionText: "A sample is chosen such that every member of the population has an equal chance of being selected. This is called:",
      optionA: "Simple Random Sampling", optionB: "Stratified Sampling", optionC: "Convenience Sampling", optionD: "Systematic Sampling",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "Simple Random Sampling gives every population element an equal probability of selection."
    },
    {
      questionText: "The probability of rejecting a true null hypothesis is known as:",
      optionA: "Type I error rate (alpha)", optionB: "Type II error rate (beta)", optionC: "Power of the test", optionD: "Confidence level",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "Type I error is rejecting a true null hypothesis, represented by the significance level alpha."
    },
    {
      questionText: "Failing to reject a false null hypothesis is known as:",
      optionA: "Type II error", optionB: "Type I error", optionC: "Correct decision", optionD: "Power",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "Type II error occurs when we fail to reject a null hypothesis that is actually false."
    },
    {
      questionText: "The power of a hypothesis test is defined as:",
      optionA: "1 - beta", optionB: "1 - alpha", optionC: "alpha", optionD: "beta",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "Power is the probability of correctly rejecting a false null hypothesis, defined as 1 - beta."
    },
    {
      questionText: "What is the p-value in hypothesis testing?",
      optionA: "Probability of obtaining results at least as extreme as observed, assuming null is true", optionB: "Probability that null is true", optionC: "Probability that alternative is true", optionD: "Type I error rate",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "p-value measures strength of evidence against the null under the assumption that the null is true."
    },
    {
      questionText: "If a p-value is 0.03, and the significance level alpha is 0.05, what is the decision?",
      optionA: "Reject the null hypothesis", optionB: "Fail to reject the null hypothesis", optionC: "Accept the null hypothesis", optionD: "Redo the test",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "Since p-value (0.03) <= alpha (0.05), we reject the null hypothesis."
    },
    {
      questionText: "Which distribution is used for testing the equality of variances of two normal populations?",
      optionA: "F-distribution", optionB: "t-distribution", optionC: "Chi-square distribution", optionD: "Normal distribution",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "The ratio of two independent chi-square variables divided by their degrees of freedom follows an F-distribution."
    },
    {
      questionText: "Which test is used to determine if there is a significant association between two categorical variables?",
      optionA: "Chi-square test of independence", optionB: "Two-sample t-test", optionC: "ANOVA", optionD: "Z-test",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "The Chi-square test of independence evaluates associations between categorical attributes."
    },
    {
      questionText: "ANOVA (Analysis of Variance) is used to test the equality of:",
      optionA: "Means of three or more groups", optionB: "Variances of three or more groups", optionC: "Medians of three or more groups", optionD: "Proportions of three or more groups",
      correctAnswer: "A", topic: "Statistics", difficulty: "medium" as const,
      explanation: "ANOVA tests whether the means of three or more independent groups are significantly different."
    },
    {
      questionText: "What is the degree of freedom for a sample variance calculation from a sample of size n?",
      optionA: "n - 1", optionB: "n", optionC: "n - 2", optionD: "n + 1",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "Degrees of freedom for sample variance equals n - 1 (since 1 degree is lost estimating the mean)."
    },
    {
      questionText: "The standard error of the sample mean is calculated as:",
      optionA: "sigma / sqrt(n)", optionB: "sigma * sqrt(n)", optionC: "sigma / n", optionD: "variance / n",
      correctAnswer: "A", topic: "Statistics", difficulty: "easy" as const,
      explanation: "The standard error is the standard deviation of sample means, equal to sigma / sqrt(n)."
    },
    // Adding 20 more questions to reach 100
    {
      questionText: "For any two events A and B, P(A or B) is always equal to:",
      optionA: "P(A) + P(B) - P(A and B)", optionB: "P(A) + P(B)", optionC: "P(A) * P(B)", optionD: "P(A) / P(B)",
      correctAnswer: "A", topic: "Probability", difficulty: "easy" as const,
      explanation: "The general addition rule states P(A or B) = P(A) + P(B) - P(A and B)."
    },
    {
      questionText: "If a die is rolled, what is the probability of rolling an even number or a number greater than 4?",
      optionA: "2/3", optionB: "1/2", optionC: "5/6", optionD: "1/3",
      correctAnswer: "A", topic: "Probability", difficulty: "medium" as const,
      explanation: "Even: {2,4,6}. > 4: {5,6}. Union: {2,4,5,6} (4 outcomes). P = 4/6 = 2/3."
    },
    {
      questionText: "Which of the following is true for any probability P(A)?",
      optionA: "0 <= P(A) <= 1", optionB: "-1 <= P(A) <= 1", optionC: "P(A) >= 1", optionD: "P(A) < 0",
      correctAnswer: "A", topic: "Probability", difficulty: "easy" as const,
      explanation: "Probability values are always bounded between 0 and 1 inclusive."
    },
    {
      questionText: "What is the probability of selecting a red card or a Queen from a standard deck of 52 cards?",
      optionA: "7/13", optionB: "1/2", optionC: "15/26", optionD: "4/13",
      correctAnswer: "A", topic: "Probability", difficulty: "medium" as const,
      explanation: "Red cards = 26. Queens = 4. Red Queens = 2. P = (26 + 4 - 2)/52 = 28/52 = 7/13."
    },
    {
      questionText: "If the probability of rain is 0.2, what are the odds against it raining?",
      optionA: "4 to 1", optionB: "1 to 4", optionC: "5 to 1", optionD: "1 to 5",
      correctAnswer: "A", topic: "Probability", difficulty: "medium" as const,
      explanation: "P(No Rain) = 0.8. Odds against = P(No Rain) : P(Rain) = 0.8 : 0.2 = 4 : 1."
    },
    {
      questionText: "If P(A) = 0.4 and P(B|A) = 0.5, what is P(A and B)?",
      optionA: "0.2", optionB: "0.9", optionC: "0.1", optionD: "0.8",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "easy" as const,
      explanation: "P(A and B) = P(A) * P(B|A) = 0.4 * 0.5 = 0.2."
    },
    {
      questionText: "A family has 2 children. What is the probability that both are boys given that at least one is a boy?",
      optionA: "1/3", optionB: "1/2", optionC: "1/4", optionD: "2/3",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "hard" as const,
      explanation: "Sample space: {BB, BG, GB}. Both boys is {BB} (1 outcome out of 3). P = 1/3."
    },
    {
      questionText: "If P(A and B) = 0.15 and P(A) = 0.5, what is P(B | A)?",
      optionA: "0.3", optionB: "0.075", optionC: "0.65", optionD: "0.15",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "easy" as const,
      explanation: "P(B|A) = P(A and B) / P(A) = 0.15 / 0.5 = 0.3."
    },
    {
      questionText: "An urn has 4 white and 6 black balls. If two are drawn without replacement, what is P(second is black | first is black)?",
      optionA: "5/9", optionB: "6/10", optionC: "5/10", optionD: "4/9",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "medium" as const,
      explanation: "If first is black, 4 white and 5 black remain (9 total). P = 5/9."
    },
    {
      questionText: "If P(A|B) = P(A), then events A and B are:",
      optionA: "Independent", optionB: "Mutually exclusive", optionC: "Dependent", optionD: "Complementary",
      correctAnswer: "A", topic: "Conditional Probability", difficulty: "easy" as const,
      explanation: "Events are independent if occurrence of B does not affect probability of A."
    },
    {
      questionText: "A diagnostic test for a disease has a 5% false positive rate and 0% false negative rate. If 2% of the population has the disease, what is the probability that a positive test is a true positive?",
      optionA: "28.6%", optionB: "95.0%", optionC: "2.0%", optionD: "98.0%",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "hard" as const,
      explanation: "P(D|+) = (1.0*0.02) / (1.0*0.02 + 0.05*0.98) = 0.02 / (0.02 + 0.049) = 0.02/0.069 ≈ 28.6%."
    },
    {
      questionText: "A cab was involved in a hit-and-run at night. Two cab companies, Green (85%) and Blue (15%), operate. A witness identifies the cab as Blue. The court tests witness reliability, showing they identify the color correctly 80% of the time. What is the probability the cab was Blue?",
      optionA: "41.4%", optionB: "80.0%", optionC: "15.0%", optionD: "12.0%",
      correctAnswer: "A", topic: "Bayes Theorem", difficulty: "hard" as const,
      explanation: "P(Blue|IdentifiedBlue) = (0.15*0.80) / (0.15*0.80 + 0.85*0.20) = 0.12 / (0.12 + 0.17) = 12/29 ≈ 41.4%."
    },
    {
      questionText: "For any discrete random variable X, the variance Var(X) is defined as:",
      optionA: "E[(X - E[X])^2]", optionB: "E[X^2] - E[X]", optionC: "E[X] - Mean", optionD: "Standard Deviation",
      correctAnswer: "A", topic: "Variance", difficulty: "medium" as const,
      explanation: "Variance is defined as the expected squared deviation from the mean, E[(X - E[X])^2]."
    },
    {
      questionText: "The distribution whose density function is a constant horizontal line over an interval [a, b] is the:",
      optionA: "Continuous Uniform distribution", optionB: "Normal distribution", optionC: "Exponential distribution", optionD: "Binomial distribution",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "A horizontal density function indicates equally likely outcomes in the interval, i.e., uniform."
    },
    {
      questionText: "For a standard normal variable Z, P(Z > 0) is equal to:",
      optionA: "0.5", optionB: "0", optionC: "1.0", optionD: "0.68",
      correctAnswer: "A", topic: "Probability Distributions", difficulty: "easy" as const,
      explanation: "Since standard normal is symmetric about 0, exactly 50% of the probability lies above 0."
    },
    {
      questionText: "What is the standard deviation of a Bernoulli random variable with success probability p?",
      optionA: "sqrt(p * (1 - p))", optionB: "p * (1 - p)", optionC: "p", optionD: "1 - p",
      correctAnswer: "A", topic: "Standard Deviation", difficulty: "medium" as const,
      explanation: "Bernoulli variance is p(1-p), so standard deviation is its square root."
    },
    {
      questionText: "If the correlation coefficient r between two variables is 1.0, the scatter plot points will:",
      optionA: "Lie perfectly on a straight line with positive slope", optionB: "Be randomly dispersed", optionC: "Lie perfectly on a straight line with negative slope", optionD: "Form a circle",
      correctAnswer: "A", topic: "Correlation", difficulty: "easy" as const,
      explanation: "r = 1.0 represents a perfect positive linear relationship."
    },
    {
      questionText: "If the regression equation is Y = 10 - 3X, what is the value of Y when X = 2?",
      optionA: "4", optionB: "16", optionC: "10", optionD: "7",
      correctAnswer: "A", topic: "Regression", difficulty: "easy" as const,
      explanation: "Y = 10 - 3(2) = 10 - 6 = 4."
    },
    {
      questionText: "The error term in a linear regression model is also called the:",
      optionA: "Residual", optionB: "Slope", optionC: "Intercept", optionD: "Coefficient",
      correctAnswer: "A", topic: "Regression", difficulty: "easy" as const,
      explanation: "Residuals are the sample estimates of the population error terms."
    },
    {
      questionText: "Which of the following values cannot be a correlation coefficient?",
      optionA: "1.5", optionB: "-0.5", optionC: "0.0", optionD: "0.99",
      correctAnswer: "A", topic: "Correlation", difficulty: "easy" as const,
      explanation: "Correlation coefficients must lie in the range [-1.0, 1.0]. 1.5 is invalid."
    }
  ];

  const questionsToInsert = rawQuestions.map((q, idx) => ({
    id: `q-${idx + 1}`,
    assessmentId,
    questionText: q.questionText,
    optionA: q.optionA,
    optionB: q.optionB,
    optionC: q.optionC,
    optionD: q.optionD,
    correctAnswer: q.correctAnswer,
    marks: 1.0,
    topic: q.topic,
    difficulty: q.difficulty,
    questionOrder: idx + 1,
    explanation: q.explanation,
    createdAt: now,
    updatedAt: now,
  }));

  const chunkSize = 20;
  for (let i = 0; i < questionsToInsert.length; i += chunkSize) {
    const chunk = questionsToInsert.slice(i, i + chunkSize);
    await db.insert(questions).values(chunk);
  }

  console.log(`Successfully seeded ${questionsToInsert.length} questions.`);
  console.log("Seeding complete!");
  process.exit(0);
}

main().catch(err => {
  console.error("Seeding failed:", err);
  process.exit(1);
});
