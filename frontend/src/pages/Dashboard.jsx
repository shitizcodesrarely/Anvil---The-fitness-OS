import PageHeader from "../components/layout/PageHeader";
import { Skeleton } from "../components/ui";
import { useDashboardData } from "../hooks/useDashboardData";
import TodayWorkoutCard from "../components/dashboard/TodayWorkoutCard";
import StreakXpCard from "../components/dashboard/StreakXpCard";
import WeeklyActivityCard from "../components/dashboard/WeeklyActivityCard";
import NutritionCard from "../components/dashboard/NutritionCard";
import PersonalRecordsCard from "../components/dashboard/PersonalRecordsCard";
import RecentWorkoutsCard from "../components/dashboard/RecentWorkoutsCard";
import BodyMetricsCard from "../components/dashboard/BodyMetricsCard";
import MuscleVolumeCard from "../components/dashboard/MuscleVolumeCard";
import AchievementsPreviewCard from "../components/dashboard/AchievementsPreviewCard";

function DashboardSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Skeleton className="h-48 lg:col-span-2" />
      <Skeleton className="h-48" />
      <Skeleton className="h-56 lg:col-span-2" />
      <Skeleton className="h-56" />
      <Skeleton className="h-44" />
      <Skeleton className="h-44" />
      <Skeleton className="h-44" />
      <Skeleton className="h-44 lg:col-span-2" />
      <Skeleton className="h-44" />
    </div>
  );
}

export default function Dashboard() {
  const { data, loading } = useDashboardData();

  return (
    <>
      <PageHeader title="Dashboard" />
      <div className="p-5 md:p-8">
        {loading || !data ? (
          <DashboardSkeleton />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <TodayWorkoutCard workout={data.todayWorkout} className="lg:col-span-2" />
            <StreakXpCard streak={data.streak} xp={data.xp} />

            <WeeklyActivityCard days={data.weeklyActivity} className="lg:col-span-2" />
            <NutritionCard nutrition={data.nutritionToday} />

            <PersonalRecordsCard records={data.personalRecords} />
            <RecentWorkoutsCard workouts={data.recentWorkouts} />
            <BodyMetricsCard metrics={data.bodyMetrics} />

            <MuscleVolumeCard muscles={data.muscleVolume} className="lg:col-span-2" />
            <AchievementsPreviewCard achievements={data.achievementsPreview} />
          </div>
        )}
      </div>
    </>
  );
}
