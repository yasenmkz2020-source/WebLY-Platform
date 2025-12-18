import { ABTest, ABVariant } from '../abTypes';

const MOCK_TESTS: ABTest[] = [
    {
        id: 'test_101',
        funnelId: 'funnel_A',
        pageId: 'page_optin',
        name: 'تحسين عنوان الصفحة الرئيسية',
        status: 'running',
        primaryMetric: 'conversion_rate',
        startDate: '2023-12-01',
        variants: [
            {
                id: 'var_A', testId: 'test_101', name: 'Original Title', type: 'control',
                trafficAllocation: 0.5, currentProbability: 0.2,
                visitors: 1200, conversions: 120, revenue: 0,
                conversionRate: 0.10, probabilityToWin: 0.15, credibleIntervalLO: 0.08, credibleIntervalHI: 0.12
            },
            {
                id: 'var_B', testId: 'test_101', name: 'AI Value Prop V1', type: 'variant',
                trafficAllocation: 0.5, currentProbability: 0.8,
                visitors: 1150, conversions: 160, revenue: 0,
                conversionRate: 0.139, probabilityToWin: 0.85, credibleIntervalLO: 0.12, credibleIntervalHI: 0.16
            }
        ],
        autoStopEnabled: true,
        minSampleRequired: 500,
        aiGenerated: true
    },
    {
        id: 'test_102',
        funnelId: 'funnel_B',
        pageId: 'page_sales',
        name: 'تجربة ألوان زر الشراء',
        status: 'concluded',
        primaryMetric: 'revenue_per_visitor',
        startDate: '2023-11-15',
        endDate: '2023-11-30',
        winnerVariantId: 'var_D',
        variants: [
            {
                id: 'var_C', testId: 'test_102', name: 'Green Button', type: 'control',
                trafficAllocation: 0.5, currentProbability: 0,
                visitors: 5000, conversions: 200, revenue: 10000,
                conversionRate: 0.04, probabilityToWin: 0.01, credibleIntervalLO: 0.035, credibleIntervalHI: 0.045
            },
            {
                id: 'var_D', testId: 'test_102', name: 'Red Urgency Button', type: 'variant',
                trafficAllocation: 0.5, currentProbability: 1,
                visitors: 5050, conversions: 350, revenue: 17500,
                conversionRate: 0.069, probabilityToWin: 0.99, credibleIntervalLO: 0.062, credibleIntervalHI: 0.076
            }
        ],
        autoStopEnabled: false,
        minSampleRequired: 1000,
        aiGenerated: false
    }
];

export const abTestService = {
    getTests: async (): Promise<ABTest[]> => {
        return new Promise(resolve => setTimeout(() => resolve(MOCK_TESTS), 600));
    },

    getTestById: async (id: string): Promise<ABTest | undefined> => {
        return new Promise(resolve => setTimeout(() => resolve(MOCK_TESTS.find(t => t.id === id)), 400));
    },

    createTest: async (newTest: Partial<ABTest>): Promise<ABTest> => {
        console.log("Creating AB Test:", newTest);
        const test: ABTest = {
            id: `test_${Math.floor(Math.random() * 1000)}`,
            status: 'draft',
            variants: [],
            ...newTest
        } as ABTest;
        MOCK_TESTS.push(test);
        return new Promise(resolve => setTimeout(() => resolve(test), 800));
    },

    startTest: async (id: string): Promise<void> => {
        console.log(`Starting test ${id}`);
        const test = MOCK_TESTS.find(t => t.id === id);
        if (test) test.status = 'running';
        return Promise.resolve();
    },

    stopTest: async (id: string): Promise<void> => {
        console.log(`Stopping test ${id}`);
        const test = MOCK_TESTS.find(t => t.id === id);
        if (test) test.status = 'paused';
        return Promise.resolve();
    },

    promoteVariant: async (testId: string, variantId: string): Promise<void> => {
        console.log(`Promoting variant ${variantId} of test ${testId}`);
        const test = MOCK_TESTS.find(t => t.id === testId);
        if (test) {
            test.status = 'concluded';
            test.winnerVariantId = variantId;
        }
        return Promise.resolve();
    },

    generateAIVariants: async (funnelContext: any, element: string): Promise<any[]> => {
        console.log("Calling AI for A/B variants...");
        return new Promise(resolve => setTimeout(() => resolve([
            { name: "Scarcity Focused", content: "Don't miss out - Offer ends in 24h!", rationale: "Uses urgency to drive action." },
            { name: "Benefit Focused", content: "Unlock 3x Revenue with AI Funnels", rationale: "Highlights direct value benefit." },
            { name: "Question Hook", content: "Ready to automate your sales?", rationale: "Engages user with a relevant question." }
        ]), 1500));
    }
};
