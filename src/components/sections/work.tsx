import Image from "next/image";
import { work } from "~/data/work";
import { ViewMoreLink } from "../common/view-more-link";

export const WorkSection = () => {
  const highlightedWork = [...work].splice(0, 4);

  return (
    <section>
      <div className="w-full flex justify-between items-center">
        <h2 className="font-bitcount text-3xl">Work</h2>
        <ViewMoreLink link="/work" />
      </div>
      <div className="flex flex-col mt-2">
        {highlightedWork.map((item, index) => {
          return <WorkItem key={index} {...item} />;
        })}
      </div>
    </section>
  );
};

const WorkItem = ({
  image,
  employer,
  startDate,
  role,
  endDate,
}: {
  image?: string;
  employer: string;
  startDate: string;
  endDate: string;
  role: string;
}) => {
  return (
    <div className="w-full flex flex-col text-sm border-t border-secondary py-2">
      <div className="flex items-center gap-4 justify-between">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-8 h-8 hidden rounded-md bg-none dark:bg-[#101113] border border-[#343a40/20] font-semibold sm:flex items-center text-xs justify-center">
            {image ? (
              <Image
                src={image}
                alt={employer}
                width={16}
                height={16}
                className="w-4 h-4"
              />
            ) : (
              <span>{employer.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="flex items-center gap-1">
            <span className="font-medium">{employer}</span>·
            <span className="text-[#8d8b86]">{role}</span>
          </div>
        </div>
        <span className="text-xs">
          {startDate.split(" ")[1]} - {endDate.split(" ")[1] ?? endDate}
        </span>
      </div>
    </div>
  );
};
