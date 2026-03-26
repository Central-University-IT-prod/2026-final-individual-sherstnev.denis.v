import RoundScreen from "@/screens/round";
import RegScreen from "@/screens/reg";
import FinalScreen from "@/screens/final";
import ResultsScreen from "@/screens/results";

export const steps = [
  {
    id: 0,
    element: <RegScreen />,
    name: "steps.registration",
  },
  {
    id: 1,
    element: <RoundScreen />,
    name: "steps.firstRound",
  },
  {
    id: 2,
    element: <RoundScreen />,
    name: "steps.secondRound",
  },
  {
    id: 3,
    element: <FinalScreen />,
    name: "steps.finalRound",
  },
  {
    id: 4,
    element: <ResultsScreen />,
    name: "steps.results",
  },
];
