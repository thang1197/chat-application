"use client";
import React, { useState } from "react";
import { Pagination } from "flowbite-react";
import "./css/TableCustom.scss";

export type TableHead = {
  id: string;
  title: string;
};

type TableProps = {
  tableHead: TableHead[];
  children: React.ReactNode;
  hasPaging?: boolean;
  total?: number;
  currentPage?: number;
  itemsPerPage: number
};

export function TableCustom(props: TableProps) {
  const { tableHead, children, hasPaging } = props;
  const [currentPage, setCurrentPage] = useState(1);
  // const indexOfLastItem = currentPage * itemsPerPage;
  // const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  // const currentItems = users.slice(indexOfFirstItem, indexOfLastItem);

  // const totalPages = total ? Math.ceil(users.length / itemsPerPage) : 0;

  const onPageChange = (page: number) => setCurrentPage(page)

  return (
    <div className="flex flex-col max-h-full overflow-auto">
      {/* Table Container */}
      <table className="table-custom">
        {/* Sticky Header */}
        <thead>
          <tr>
            {tableHead.map((head: TableHead, index: number) => (
              <th
                key={head.id}
                className={`${index !== 0 ? "border-l-2" : ""
                  }`}
              >
                {head.title}
              </th>
            ))}
          </tr>
        </thead>

        {/* Scrollable Body */}
        <tbody>
          {children}
        </tbody>

      </table>

      {/* Pagination */}
      {hasPaging && (
        <div className="table-pagination">
          <Pagination
            className="text-sm"
            currentPage={currentPage}
            onPageChange={onPageChange}
            showIcons={true}
            totalPages={2}
          />
        </div>
      )}
    </div>
  );
}

