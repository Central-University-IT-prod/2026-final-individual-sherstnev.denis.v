import useGameStore from "@/stores/gameStore";
import { Players } from '@/components/players';
import { steps } from '@/lib/steps';

export default function Game() {
    const { currentStep } = useGameStore();

    return (
        <div className='flex flex-col gap-3'>
            {
                currentStep < 3
                ?
                <Players />
                :
                ''
            }
            {steps.find((step) => step.id === currentStep)?.element}
        </div>
    );
}
